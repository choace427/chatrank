import { InsertPipelineKeywordRoughPassCohorts, SelectBrand } from "@chatrank/db"
import type { Dependencies } from "~/context/dependencies"

type GetRoughEstimatesTaskParams = {
  dependencies: Dependencies
  brand: SelectBrand
  force: boolean
  date: string
  slice: { base: number, value: number }
}

export const getRoughEstimatesTask = (params: GetRoughEstimatesTaskParams) => {
  return async () => {
    const { dependencies, brand, force, date, slice } = params
    const { serpwow, db: { db } } = dependencies
    const { base, value } = slice

    // Clean previous runs to ensure we start fresh
    const hasPrevious = await db.pipeline.keywordRoughPassCohorts.getByBrandIdAndDate(brand.id, date)
    if (hasPrevious.length > 0 && !force) return
    if (force) {
      await db.pipeline.keywordRoughPassCohorts.cleanForBrandAndDate(brand.id, date)
    }

    const keywordPipeline = await db.pipeline.keywords.getByBrandId(brand.id)

    if (!keywordPipeline || !keywordPipeline.keywords) {
      throw new Error('No keywords found for brand')
    }

    const { keywords } = keywordPipeline
    const uniqueKeywords = [...new Set(keywords.map(k => k.keyword))]
    let toInsert: InsertPipelineKeywordRoughPassCohorts[] = []

    // Process keywords in batches starting every 4
    // to ensure overlap
    for (let i = 0; i < uniqueKeywords.length; i += 4) {
      if (((i / 4) % base) !== value) {
        continue
      }
      // get a batch of size 5, last will overlap
      const batch = uniqueKeywords.slice(i, i + 5)
      const values = await serpwow.getTrendsTimeseries(batch)
      const timeline = values.interest_over_time.timeline_data.map(d => ({
        timestamp: parseInt(d.timestamp, 10) * 1000,
        keywords: d.values.map(value => ({
          keyword: value.query,
          cohortScore: parseFloat(value.value),
        })),
      }))

      if (timeline.length === 0) {
        throw new Error('No timeline data found for brand')
      }

      toInsert.push({
        organizationId: brand.organizationId,
        brandId: brand.id,
        keywords: timeline[0].keywords,
        roughPassIndex: i / 4,
        date,
      })

      if (toInsert.length < 20) {
        await db.pipeline.keywordRoughPassCohorts.createBatch(toInsert)
        toInsert = []
      }
    }

    // Store the search queries
    await db.pipeline.keywordRoughPassCohorts.createBatch(toInsert)
  }
}