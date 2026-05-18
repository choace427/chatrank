import { t } from '../t'
import { z } from 'zod'

export const loadIntegrations = t.procedure
  .input(z.object({
    integrationKey: z.enum(['GoogleTracking']),
    brandId: z.string(),
  }))
  .query(({ input, ctx }) => {
    ctx.services.webappCache.checkBrand(ctx.auth, input.brandId)
    return ctx.services.readDb.integrationConnections.getIntegrationConnection(input.integrationKey, input.brandId)
  })
