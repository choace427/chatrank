import { AppServerContext } from '../../context'
import { getSnapshotDate } from '../../controllers/common/dates'

export const loadTopBrands = async (ctx: AppServerContext, brandId: string) => {
  const snapshotDate = await getSnapshotDate(ctx, brandId)
  if (!snapshotDate) {
    return []
  }
  const brands = await ctx.services.readDb.analytics.rankResults.getTopBrands(
    brandId,
    snapshotDate,
    snapshotDate
  )
  return brands
}

export type TopBrands = Awaited<ReturnType<typeof loadTopBrands>>