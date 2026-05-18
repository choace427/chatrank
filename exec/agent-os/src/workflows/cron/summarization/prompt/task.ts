import { SelectAnalyticsPrompt, SelectBrand } from "@chatrank/db"
import type { Dependencies } from "~/context/dependencies"

type GeneratePromptTaskParams = {
  dependencies: Dependencies
  prompt: SelectAnalyticsPrompt
  brand: SelectBrand
  date: string
}

export const generatePromptTask = (params: GeneratePromptTaskParams) => {
  return async () => {
    const { dependencies, prompt, date, brand } = params

    const { db: { db } } = dependencies

    // clear old data
    await db.rollups.dailyPrompts.clearForRun(date, prompt.id)

    // Query rank results
    const totalSampleSize = await db.pipeline.rankRagResults.getSumSamplesByPrompt([prompt.id], date, date)
    const rankResults = await db.analytics.rankResults.listByDateAndPromptId(date, prompt.id, true)

    // Combine results
    let sumRank = 0
    let totalOccurences = 0
    let rankDenominator = 0
    for (const result of rankResults) {
      const { averageRank, occurrences, sampleSize } = result
      sumRank += (averageRank * sampleSize)
      if (averageRank > 0) {
        rankDenominator += sampleSize
      }
      totalOccurences += occurrences
    }


    // Store cached summary prompt stats
    await db.rollups.dailyPrompts.create({
      promptId: prompt.id,
      organizationId: brand.organizationId,
      brandId: prompt.brandId,
      date,
      averageRank: rankDenominator > 0 ? sumRank / rankDenominator : 0,
      occurrencePercentage: totalSampleSize > 0 ? totalOccurences / totalSampleSize : 0,
      totalOccurences,
      samples: totalSampleSize,
    })
  }
}