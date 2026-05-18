import { AppLoadContext, redirect, json } from "@remix-run/cloudflare";
import { getEnv } from '@chatrank/api'
import { google } from '~/services/auth'
import { redirectUrlFromRequestUrl } from './redirectUrlFromRequestUrl'
import { loadServerContext } from '@chatrank/api'
import { createSessionHeadersForUser } from './createSessionHeadersForUser'
import { decodeAuthState } from './state'

export const handleTokenResponse = async (
  strategy: string | undefined,
  request: Request,
  context: AppLoadContext
) => {
  if (strategy !== 'google') {
    throw new Error(`Unknown strategy: ${strategy}`)
  }
  const env = getEnv(context)
  const search = new URLSearchParams(new URL(request.url).search);
  const code = search.get('code')
  // get state
  const state = decodeAuthState(search.get('state') ?? '')
  const returnUrl = state.returnUrl ?? '/'
  const refererDomain = state.domain
  const isIntegrationRequest = !!state.integration

  if (!code) {
    return json({
      error: 'Invalid code',
    }, {
      status: 400,
    })
  }
  
  let tokenRedirectTo = redirectUrlFromRequestUrl(request.url)
  if (refererDomain.startsWith('http://localhost:5560')) {
    tokenRedirectTo = redirectUrlFromRequestUrl(request.url.replace('5550', '5560'))
  }
  const token = await google.loadToken({
    code,
    clientId: env.secrets.GoogleOauthClientId,
    clientSecret: env.secrets.GoogleOauthClientSecret,
    redirectTo: tokenRedirectTo,
  })
  const userInfo = await google.getUserInfo(token.accessToken)
  
  // Create or get user
  const ctx = await loadServerContext(context, request)
  let user;

  if (isIntegrationRequest) {
    const session = ctx.auth.getUserSessionOrNoAuth()
    user = await ctx.services.db.users.getById(session.userId)
    if (!user) {
      throw new Error('User not found')
    }
    if (!state.brandId || !state.integration) {
      throw new Error('Invalid state')
    }

    // TODO if we need to support more times
    if (!state.propertyId) {
      throw new Error('Property ID is required')
    }

    const brand = await ctx.services.db.brands.loadById(state.brandId)
    if (!brand) {
      throw new Error(`Brand ${state.brandId} not found`)
    }
    await ctx.services.db.integrationConnections.upsertByIntegrationAndBrandId(state.integration, brand.id, {
      brandId: brand.id,
      organizationId: brand.organizationId,
      createdByUserId: user.id,
      integrationKey: state.integration,
      state: 'connected',
      data: {
        kind: 'GoogleTracking',
        data: {
          propertyId: state.propertyId,
          token: {
            accessToken: token.accessToken,
            expiresAt: (token.expiresIn * 1000) + Date.now(),
            refreshToken: token.refreshToken,
            scope: token.scope,
            tokenType: token.tokenType,
          },
        },
      },
    })
  } else {
    user = await ctx.services.db.users.getByEmail(userInfo.email)
    if (!user) {
      // Create user with organization
      user = await ctx.services.db.users.create({
        email: userInfo.email,
        name: userInfo.name,
        avatarUrl: userInfo.picture,
        memberships: [],
      })
    }
    if (state.referral) {
      await ctx.services.db.rewardfulReferrals.upsert(user.id, state.referral)
    }
  }

  if (!user) {
    throw new Error('User not found')
  }

  const isNewUser = !user.memberships || user.memberships.length === 0

  let redirectTo: string = '/'
  if (user.email.endsWith('@chatrank.ai')) {
    redirectTo = '/admin'
  }
  
  const hostname = new URL(refererDomain).hostname
  const redirectHost = hostname.includes('localhost') ? '' : `https://app.${hostname}`
  let redirectPath = returnUrl ?? redirectTo
  if (!redirectPath.startsWith('/')) {
    redirectPath = `/${redirectPath}`
  }

  console.log('redirecting to', `${redirectHost}${redirectPath}`)

  if (isNewUser) {
    redirectPath = `/orgs?isNewUser=true`
  }

  return redirect(`${redirectHost}${redirectPath}`, {
    headers: await createSessionHeadersForUser(context, request, { userId: user.id }),
  });
}
