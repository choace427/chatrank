import { AppLoadContext, redirect, json } from "@remix-run/cloudflare";
import { getEnv } from '@chatrank/api'
import { loadServerContext } from '@chatrank/api'
import { createSessionHeadersForUser } from './createSessionHeadersForUser'

export const impersonate = async (
  context: AppLoadContext,
  request: Request,
  userId: string,
  redirectUrl?: string,
) => {
  const env = getEnv(context)
  const url = redirectUrl || env.tier === 'development' ? 'http://localhost:5560' : 'https://app.chatrank.ai/'
  const ctx = await loadServerContext(context, request)
  const currentUser = ctx.auth.getUserSessionOrRedirect()
  const user = await ctx.services.db.users.getById(userId)
  return redirect(url, {
    headers: await createSessionHeadersForUser(context, request, { userId: user.id, impersonatedByUserId: currentUser.userId }),
  });
}

export const unimpersonate = async (
  context: AppLoadContext,
  request: Request,
) => {
  const env = getEnv(context)
  const url = env.tier === 'development' ? 'http://localhost:5560' : 'https://app.chatrank.ai/'
  const ctx = await loadServerContext(context, request)
  const currentUser = ctx.auth.getUserSessionOrRedirect()
  if (!currentUser.impersonatedByUserId) {
    return new Response('Not impersonated', { status: 400 })
  }
  return redirect(url, {
    headers: await createSessionHeadersForUser(context, request, { userId: currentUser.impersonatedByUserId }),
  });
}