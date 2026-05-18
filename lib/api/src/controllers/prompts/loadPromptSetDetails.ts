import { AppServerContext } from '../../context/AppServiceContext'
import { getSnapshotDate } from '../common/dates'

const loadStats = async (ctx: AppServerContext, brandId: string, promptIds: string[]) => {
  const snapshotDt = await getSnapshotDate(ctx, brandId)
  if (!snapshotDt) {
    return { brands: [], selfBrandOccurences: 0 }
  }

  const [totalCount, brands, selfBrandOccurences] = await Promise.all([
    ctx.services.readDb.pipeline.rankRagResults.getSumSamplesByPrompt(promptIds, snapshotDt, snapshotDt),
    ctx.services.readDb.analytics.rankResults.getTopBrandsByPrompts(promptIds, snapshotDt, snapshotDt),
    ctx.services.readDb.analytics.rankResults.getSelfBrandOccurencesByPrompts(promptIds, snapshotDt, snapshotDt),
  ])
  
  return {
    brands: brands.map(brand => ({
      ...brand,
      occurrencePercentage: (brand.totalOccurences / totalCount),
    })).sort((a, b) => b.occurrencePercentage - a.occurrencePercentage),
    selfBrandOccurences: totalCount === 0 ? 0 : selfBrandOccurences.sum / totalCount,
    averageRank: selfBrandOccurences.averageRank,
  }
}

export const loadTopicTopBrands = async (ctx: AppServerContext, brandId: string, topic: string) => {
  const promptIds = await ctx.services.readDb.analytics.prompts.listAllIdsByTopic(topic, brandId)
  return loadStats(ctx, brandId, promptIds)
}

export const loadPromptTopBrands = async (ctx: AppServerContext, brandId: string, promptId: string) => {
  return loadStats(ctx, brandId, [promptId])
}

export type PromptSetTopBrandsData = Awaited<ReturnType<typeof loadTopicTopBrands>>

