import { AppServerContext } from '../../context'
import { loadClient } from './loadClient'

type TrafficSource = {
  source: string
  medium?: string
}

const trafficSources: TrafficSource[] = [
  { source: 'chatgpt.com' },
  { source: 'google', medium: 'organic' }
]

export const loadUtmTracking = async (ctx: AppServerContext, brandId: string) => {
  await ctx.services.webappCache.checkBrand(ctx.auth, brandId)
  const client = await loadClient(ctx, brandId)
  if (!client) {
    throw new Error('Google Analytics client not configured')
  }
  const results = await Promise.all(
    trafficSources.map(({ source, medium }) =>
      client.getTrafficBySource(source, medium)
      .then(data => ({ source, medium, data }))
    )
  )
  return results
}

export const loadTopPages = async (ctx: AppServerContext, brandId: string) => {
  await ctx.services.webappCache.checkBrand(ctx.auth, brandId)
  const client = await loadClient(ctx, brandId)

  const endDate = new Date()
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - 7)
  const previousStart = new Date()
  previousStart.setDate(previousStart.getDate() - 14)
  if (!client) {
    throw new Error('Google Analytics client not configured')
  }
  const current = await client.getTopLandingPages(trafficSources.map(s => s.source), [startDate, endDate])
  const previous = await client.getTopLandingPages(trafficSources.map(s => s.source), [previousStart, startDate])
  return { current, previous }
}
