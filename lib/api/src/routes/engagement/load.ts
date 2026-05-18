import { t } from '../t'
import { z } from 'zod'

import * as controller from '../../controllers/engagement'

export const loadEngagementData = t.procedure
  .input(z.object({
    brandId: z.string(),
  }))
  .query(async ({ input, ctx }) => {
    ctx.services.webappCache.checkBrand(ctx.auth, input.brandId)
    const utm = await controller.loadUtmTracking(ctx, input.brandId)
    return utm
  })

export const loadTopPages = t.procedure
  .input(z.object({
    brandId: z.string(),
  }))
  .query(async ({ input, ctx }) => {
    ctx.services.webappCache.checkBrand(ctx.auth, input.brandId)
    const utm = await controller.loadTopPages(ctx, input.brandId)
    return utm
  })
  