import { InsertPipelineKeywordFinalCohorts, SelectBrand } from "@chatrank/db"
import type { Dependencies } from "~/context/dependencies"

import { normalizeDaisyChain } from '../util/normalizeDaisyChain'

type GetFinalEstimatesTaskParams = {
  dependencies: Dependencies
  brand: SelectBrand
  force: boolean
  date: string
  slice: { base: number, value: number }
}

export const getFinalEstimatesTask = (params: GetFinalEstimatesTaskParams) => {
  return async () => {
    const { dependencies, brand, force, date, slice } = params
    const { serpwow, db: { db } } = dependencies
    const { base, value } = slice

    // Clean previous runs to ensure we start fresh
    const hasPrevious = await db.pipeline.keywordFinalCohorts.getByBrandIdAndDate(brand.id, date)
    if (hasPrevious.length > 0 && !force) return
    if (force) {
      await db.pipeline.keywordFinalCohorts.cleanForBrandAndDate(brand.id, date)
    }

    const roughPassPipeline = await db.pipeline.keywordRoughPassCohorts.getByBrandIdAndDate(brand.id, date)

    if (!roughPassPipeline || !roughPassPipeline.length) {
      throw new Error('No rough pass cohorts found for brand')
    }

    const normalizedKeywords = normalizeDaisyChain(roughPassPipeline.map(item => (
      item.keywords.map(kw => ({
        ...kw,
        score: kw.cohortScore,
      }))
    )))

    let toInsert: InsertPipelineKeywordFinalCohorts[] = []
    // Process keywords in batches starting every 4
    // to ensure overlap
    for (let i = 0; i < normalizedKeywords.length; i += 4) {
      if (((i / 4) % base) !== value) {
        continue
      }
      // get a batch of size 5, last will overlap
      const batch = normalizedKeywords.slice(i, i + 5)
      const values = await serpwow.getTrendsTimeseries(batch.map(k => k.keyword))
      const timeline = values.interest_over_time.timeline_data.map(d => ({
        timestamp: parseInt(d.timestamp, 10) * 1000,
        keywords: d.values.map(value => {
          const foundKeyword = batch.find(k => k.keyword === value.query)
          const ratio = foundKeyword?.ratio ?? 1.0
          return ({
            keyword: value.query,
            cohortScore: parseFloat(value.value) * ratio,
          })
        }),
      }))

      if (timeline.length === 0) {
        throw new Error('No timeline data found for brand')
      }

      toInsert.push({
        organizationId: brand.organizationId,
        brandId: brand.id,
        keywords: timeline[0].keywords,
        historicalKeywords: timeline.slice(1),
        finalIndex: i / 4,
        date,
      })

      if (toInsert.length < 20) {
        await db.pipeline.keywordFinalCohorts.createBatch(toInsert)
        toInsert = []
      }
    }

    // Store the search queries
    await db.pipeline.keywordFinalCohorts.createBatch(toInsert)
  }
}