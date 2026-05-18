import { z } from 'zod'
import { t } from '../t'

export const listUsers = t.procedure
  .input(z.object({ organizationId: z.string() }))
  .query(({ input, ctx }) => {
    const { organizationId } = input
    ctx.services.webappCache.checkOrganization(ctx.auth, organizationId)
    return ctx.services.readDb.users.getByOrganization(organizationId)
  })
