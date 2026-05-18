import { AppLoadContext } from "@remix-run/cloudflare"
import { session } from '~/services/auth'
import { loadServerContext } from '@chatrank/api'

type Options = {
  userId: string,
  impersonatedByUserId?: string,
  maxAge?: number,
}

export const createSessionHeadersForUser = async (
  context: AppLoadContext,
  request: Request,
  options: Options
) => {
  const { userId, impersonatedByUserId, maxAge } = options
  const ctx = await loadServerContext(context, request)
  const user = await ctx.services.db.users.getById(userId)
  if (!user) {
    throw new Error('User not found')
  }
  return await session.getSetCookieHeader(context, {
    kind: 'user',
    userId,
    email: user.email,
    memberships: user.memberships ?? [],
    impersonatedByUserId,
  }, maxAge)
}
