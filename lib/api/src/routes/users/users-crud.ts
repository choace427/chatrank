import { t } from '../t'

export const loadMe = t.procedure
  .query(async ({ ctx }) => {
    if (ctx.auth.session.kind !== 'user') {
      throw new Error('Not authorized')
    }
    const authUser = ctx.auth.getUserSessionOrNoAuth()
    const dbUser = await ctx.services.webappCache.reloadUser(authUser.userId)
    if (!dbUser) {
      throw new Error('User not found')
    }
    return {
      ...dbUser,
      shouldReload: (dbUser.memberships?.length !== authUser.memberships?.length || dbUser.memberships?.some((m, i) => m.id !== authUser.memberships?.[i].id)),
    }
  })
