import { z } from 'zod'
import { t } from '../t'
import { loadVisibilitySummaryGraph as loadVisibilitySummaryGraphController } from '../../controllers/charts/visibilitySummaryGraph'
import { loadBigTrendGraph as loadBigTrendGraphController } from '../../controllers/charts/bigTrendGraph'

export const loadVisibilitySummaryGraph = t.procedure
  .input(z.object({
    brandId: z.string(),
  }))
  .query(async ({ input, ctx }) => {
    const { brandId } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    return loadVisibilitySummaryGraphController(
      ctx,
      brandId,
    )
  })

export const loadBigTrendGraph = t.procedure
  .input(z.object({
    brandId: z.string(),
    cohort: z.enum(['model', 'topic', 'prompt']),
    promptIds: z.string().array().optional(),
    topics: z.string().array().optional(),
  }))
  .query(async ({ input, ctx }) => {
    const { brandId, cohort, promptIds, topics } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    return loadBigTrendGraphController(
      ctx,
      { brandId, promptIds, topics },
      cohort,
    )
  })
  