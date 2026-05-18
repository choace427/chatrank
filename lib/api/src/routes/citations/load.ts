import { t } from '../t'
import { loadNewsroomStories as loadNewsroomStoriesController } from '../../controllers/citations/loadNewsroomStories'
import { loadTopBrands as loadTopBrandsController } from '../../controllers/citations/loadTopBrands'
import { loadTopResultsByBrandAndPromptId } from '../../controllers/citations/topResultsByBrandAndPromptId'
import { z } from 'zod'

export const loadNewsroomStories = t.procedure
  .input(z.object({
    brandId: z.string(),
    brands: z.string().array(),  
    query: z.string(),
    limit: z.number(),
    offset: z.number(),
  })).query(({ input, ctx }) => {
    ctx.services.webappCache.checkBrand(ctx.auth, input.brandId)
    return loadNewsroomStoriesController(ctx, input)
  })

export const loadTopBrands = t.procedure
  .input(z.object({
    brandId: z.string(),
  }))
  .query(({ input, ctx }) => {
    ctx.services.webappCache.checkBrand(ctx.auth, input.brandId)
    return loadTopBrandsController(ctx, input.brandId)
  })

export const loadCitations = t.procedure
  .input(z.object({
    brandId: z.string(),
    brand: z.string(),
    promptIds: z.string().array().optional().nullable(),
    topic: z.string().optional(),
  }))
  .query(async ({ input, ctx }) => {
    const { brandId, brand, topic, promptIds } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    const topicPromptIds = topic ? await ctx.services.readDb.analytics.prompts.listAllIdsByTopic(topic, brandId) : []
    const allPromptIds = [...(promptIds ?? []), ...topicPromptIds]
    const citations = await loadTopResultsByBrandAndPromptId(ctx, brandId, brand, allPromptIds)
    return citations
  })

  