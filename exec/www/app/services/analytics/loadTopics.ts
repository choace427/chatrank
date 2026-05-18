import { AppServerContext } from '@chatrank/api'

export const loadTopics = async (ctx: AppServerContext, brandId: string) => {
  const data = await ctx.services.readDb.analytics.prompts.listTopics({ brandId })
  return data
}

export type Topic = Awaited<ReturnType<typeof loadTopics>>[number]
