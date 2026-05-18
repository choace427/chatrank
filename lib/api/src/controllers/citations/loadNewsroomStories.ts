import { AppServerContext } from '../../context/AppServiceContext'
import { getSnapshotDate } from '../../controllers/common/dates'

const parseDomain = (url: string) => {
  const parsedUrl = new URL(url)
  return parsedUrl.hostname
}

export const loadNewsroomStories = async (ctx: AppServerContext, options: {
  brandId: string, brands?: string[], query: string, limit: number, offset: number
}) => {
  const { brandId, brands, query, limit, offset } = options
  const snapshotDate = await getSnapshotDate(ctx, brandId)
  if (!snapshotDate) {
    return []
  }
  let queryEmbedding: number[] | undefined = undefined
  if (query) {
    const result = await ctx.services.gptGeneralLow.getEmbeddings([query])
    queryEmbedding = result.results[0][1]
  }
  const citations = await ctx.services.readDb.analytics.rankCitations.newsStoriesSearch(
    brandId,
    {
      brands,
      date: snapshotDate,
      queryEmbedding,
      limit,
      offset
    }
  )
  return citations.map(citation => ({
    ...citation,
    domain: parseDomain(citation.url),
  }))
}

export type NewsroomStory = Awaited<ReturnType<typeof loadNewsroomStories>>