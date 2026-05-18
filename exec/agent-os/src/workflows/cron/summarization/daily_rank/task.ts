import { InsertAnalyticsRankResult, InsertPipelineRankRagResult, SelectAnalyticsPrompt, SelectBrand } from "@chatrank/db"
import { compareBrandName } from "@chatrank/util"
import type { Dependencies } from "~/context/dependencies"

type GenerateDailyRankingsTaskParams = {
  dependencies: Dependencies
  prompt: SelectAnalyticsPrompt
  brand: SelectBrand
  date: string
}

export const generateDailyRankingsTask = (params: GenerateDailyRankingsTaskParams) => {
  return async () => {
    const { dependencies, prompt, brand, date } = params
    const { db: { db } } = dependencies

    // Clean previous runs to ensure we start fresh
    await db.analytics.rankResults.clearForRun(date, prompt.id)

    // Load rankings
    const ragResults = await db.pipeline.rankRagResults.listByDateAndPromptId(date, prompt.id)

    // Generate analytics
    const byModel = new Map<string, InsertPipelineRankRagResult[]>()
    for (const result of ragResults) {
      const model = result.model
      const list = byModel.get(model) ?? []
      list.push(result)
      byModel.set(model, list)
    }

    let records: InsertAnalyticsRankResult[] = []
    const models = Array.from(byModel.entries())

    for (const [model, list] of models) {
      const stats: Record<string, { occurences: number, sumRank: number, averageRank: number }> = {}

      for (const result of list) {
        for (let i = 0; i < result.ranking.results.length; i++) {
          const item = result.ranking.results[i]
          const brand = item.brand
          const stat = stats[brand] ?? { occurences: 0, sumRank: 0, averageRank: 0 }
          stat.occurences++
          stat.sumRank += (i + 1)
          stat.averageRank = stat.sumRank / stat.occurences
          stats[brand] = stat
        }
      }

      const ranking = Object.entries(stats)
        .map(([brand, stat]) => ({
          brand,
          averageRank: stat.averageRank,
          occurrencePercentage: stat.occurences / list.length,
          occurrences: stat.occurences,
        }))
        .sort((a, b) => b.occurrences - a.occurrences)

      let hasSeenSelf = false // limit to 1 self brand
      for (let i = 0; i < ranking.length; i++) {
        const item = ranking[i]
        let isSelfBrand = false
        if (compareBrandName(brand.name, item.brand) && !hasSeenSelf) {
          hasSeenSelf = true
          isSelfBrand = true
        }

        records.push({
          promptId: prompt.id,
          brandId: brand.id,
          organizationId: brand.organizationId,
          averageRank: item.averageRank,
          occurrencePercentage: Number.isNaN(item.occurrencePercentage) ? 0 : item.occurrencePercentage,
          occurrences: item.occurrences,
          sampleSize: list.length,
          brand: item.brand,
          model,
          date,
          isSelfBrand,
        })
      }

      if (records.length > 20) {
        // create in baches of 20 to avoid overloading
        await db.analytics.rankResults.createBatch(records)
        records = []
      }
    }

    if (records.length > 0) {
      await db.analytics.rankResults.createBatch(records)
    }
  }
}