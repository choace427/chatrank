import { z } from 'zod'
import { t } from '../t'
import { loadTopicTopBrands as loadTopicTopBrandsController } from '../../controllers/prompts/loadPromptSetDetails'
import { loadCompetitiveScores } from '../../controllers/prompts/loadCompetitiveScores'
import { loadTopicTableData as loadTopicTableDataController } from '../../controllers/prompts/loadTopicTableData'


export const loadTopic = t.procedure
  .input(z.object({ brandId: z.string(), topic: z.string() }))
  .query(async ({ input, ctx }) => {
    const { brandId, topic } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    return {
      topicTopBrands: await loadTopicTopBrandsController(ctx, brandId, topic),
      competitiveScores: await loadCompetitiveScores(ctx, { brandId, topic }),
    }
  })

export const loadTopicTableData = t.procedure
  .input(z.object({ brandId: z.string() }))
  .query(async ({ input, ctx }) => {
    const { brandId } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    return loadTopicTableDataController(ctx, brandId)
  })
  
export const loadTopicsList = t.procedure
  .input(z.object({ brandId: z.string() }))
  .query(async ({ input, ctx }) => {
    const { brandId } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    return ctx.services.readDb.analytics.prompts.listTopics({ brandId })
  })
