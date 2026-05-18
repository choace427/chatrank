import { AppServerContext } from '../../context'
import { getSnapshotDate, getMonthWindowStart } from '../common/dates'

export const loadTopResultsByBrandAndPromptId = async (ctx: AppServerContext, brandId: string, brand: string, promptIds: string[]) => {
  const snapshotDate = await getSnapshotDate(ctx, brandId)
  if (!snapshotDate) {
    return []
  }
  const citations = await ctx.services.readDb.analytics.rankCitations.topResultsByBrandAndPromptId(
    brand,
    promptIds,
    getMonthWindowStart(snapshotDate),
    snapshotDate
  )
  return citations
}

export type TopResultByBrandAndPromptId = Awaited<ReturnType<typeof loadTopResultsByBrandAndPromptId>>[number]