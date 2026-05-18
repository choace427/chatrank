import { AppLoadContext, redirect } from "@remix-run/cloudflare";
import { getEnv } from '@chatrank/api'
import { google } from '~/services/auth'
import { redirectUrlFromRequestUrl } from './redirectUrlFromRequestUrl'
import { encodeAuthState } from './state'

export const handleRedirect = async (
  strategy: string | undefined,
  request: Request,
  context: AppLoadContext
) => {
  if (strategy !== 'google') {
    throw new Error(`Unknown strategy: ${strategy}`)
  }
  const env = getEnv(context)
  const url = new URL(request.url)
  const returnUrl = url.searchParams.get('returnUrl')
  const referral = url.searchParams.get('referral')
  const progressiveScopes = url.searchParams.get('scopes')
  const scopesToAdd = (progressiveScopes ? progressiveScopes.split(',') : [])
    .map(scope => google.scopes[scope as keyof typeof google.scopes])
    .filter(Boolean)
  const integration = url.searchParams.get('integration')
  const propertyId = url.searchParams.get('propertyId')
  
  const googleRedictUrl = google.getRedirectUrl({
    clientId: env.secrets.GoogleOauthClientId,
    redirectTo: redirectUrlFromRequestUrl(request.url),
    state: encodeAuthState({
      returnUrl,
      domain: request.headers.get('origin') || '',
      integration: integration === 'GoogleTracking' ? 'GoogleTracking' : undefined,
      brandId: url.searchParams.get('brandId'),
      referral,
      propertyId,
    }),
    prompt: 'consent',
    scopes: scopesToAdd,
    accessType: 'offline',
  })

  // Return a Response object with the data promise
  return redirect(googleRedictUrl);
};

