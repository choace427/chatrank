import { AppServerContext } from '../../context/AppServiceContext'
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

export const getDatesInRange = (startDate: string, endDate: string, step: number = Durations.day) => {
  const dates = []
  const start = new Date(startDate)
  const end = new Date(endDate)
  for (let ts = start.getTime(); ts <= end.getTime(); ts += step) {
    dates.push(formatDate(ts))
  }
  return dates
}
