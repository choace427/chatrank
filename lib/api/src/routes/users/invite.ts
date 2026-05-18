import { z } from 'zod'
import { t } from '../t'

export const inviteUser = t.procedure
  .input(z.object({ organizationId: z.string(), email: z.string() }))
  .mutation(async ({ input, ctx }) => {
    const { organizationId, email } = input
    ctx.services.webappCache.checkOrganization(ctx.auth, organizationId)
    const existing = await ctx.services.db.users.getByEmail(email)
    if (existing && existing.memberships?.some(m => m.id === organizationId)) {
      return existing
    }
    if (existing) {
      await ctx.services.db.users.update(existing.id, {
        memberships: [...(existing.memberships || []), { id: organizationId, kind: 'member' }]
      })
    }
    return ctx.services.db.users.create({
      email,
      name: email.split('@')[0],
      memberships: [{ id: organizationId, kind: 'member' }]
    })
  })
