import { AppServerContext } from '@chatrank/api'
import { Durations, formatDate } from '@chatrank/util'

export const getSnapshotDate = async (ctx: AppServerContext, brandId: string): Promise<string | null> => {
  const brand = await ctx.services.readDb.brands.loadById(brandId)
  if (!brand || !brand.currentSnapshotDate) return null
  return brand.currentSnapshotDate
}

export const getMonthWindowStart = <T extends string | null>(snapshotDate: T) => {
  if (snapshotDate === null) {
    return null as (T extends null ? null : never)
  }
  const dt = new Date(snapshotDate)
  const target = dt.getTime() - (5 * Durations.week)
  return formatDate(target) as (T extends null ? never : string)
}
