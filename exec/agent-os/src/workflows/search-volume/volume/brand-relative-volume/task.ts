import { InsertPipelinePromptBrandRelativeScore, SelectBrand } from "@chatrank/db"
import type { Dependencies } from "~/context/dependencies"
import { LazySetMap, SumMap } from "@chatrank/util"
import { normalizeDaisyChain } from "../../trends-measure/util/normalizeDaisyChain"

type GetBrandRelativeVolumeTaskParams = {
  dependencies: Dependencies
  brand: SelectBrand
  force: boolean
  date: string
}

export const getBrandRelativeVolumeTask = (params: GetBrandRelativeVolumeTaskParams) => {
  return async () => {
    const { dependencies, brand, force, date } = params
    const { db: { db } } = dependencies

    // Clean previous runs to ensure we start fresh
    const hasPrevious = await db.pipeline.promptBrandRelativeScore.getByBrandIdAndDate(brand.id, date)
    if (hasPrevious.length > 0 && !force) return
    if (force) {
      await db.pipeline.promptBrandRelativeScore.cleanForBrandAndDate(brand.id, date)
    }

    const keywordsPipeline = await db.pipeline.keywords.getByBrandId(brand.id)
    const finalCohortsPipeline = await db.pipeline.keywordFinalCohorts.getByBrandIdAndDate(brand.id, date)

    if (!finalCohortsPipeline || !finalCohortsPipeline.length) {
      throw new Error('No final cohorts')
    }

    if (!keywordsPipeline || !keywordsPipeline.keywords) {
      throw new Error('No keywords found for brand')
    }

    const normalizedKeywords = normalizeDaisyChain(finalCohortsPipeline.map(item => (
      item.keywords.map(kw => ({
        ...kw,
        score: kw.cohortScore,
      }))
    )), true)

    // create lookup for prompts
    const promptLookup = new LazySetMap<string, string>()
    const promptKeywordWeightLookup = new Map<string, number>()
    const promptScores = new SumMap<string>()
    for (const keyword of keywordsPipeline.keywords) {
      promptLookup.add(keyword.keyword, keyword.promptId)
      promptKeywordWeightLookup.set(`${keyword.promptId}:${keyword.keyword}`, keyword.weight)
    }

    for (const keyword of normalizedKeywords) {
      const promptIds = [...promptLookup.get(keyword.keyword).values()]
      if (!promptIds.length) {
        continue
      }

      for (const promptId of promptIds) {
        const weight = promptKeywordWeightLookup.get(`${promptId}:${keyword.keyword}`)
        if (weight === undefined) continue
        promptScores.add(promptId, weight * keyword.score)
      }
    }

    let toInsert: InsertPipelinePromptBrandRelativeScore[] = []
    for (const [promptId, promptScore] of promptScores.entries()) {
      toInsert.push({
        organizationId: brand.organizationId,
        brandId: brand.id,
        promptId,
        score: promptScore,
        date,
      })
    }

    // Store the search queries
    while (toInsert.length) {
      const insertNow = toInsert.slice(0, 20)
      toInsert = toInsert.slice(20)
      await db.pipeline.promptBrandRelativeScore.createBatch(insertNow)
    }
  }
}