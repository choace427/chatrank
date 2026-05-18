import { GoogleAnalyticsClient } from '@chatrank/integrations'

import { AppServerContext } from '../../context'

export const loadClient = async (ctx: AppServerContext, brandId: string) => {
  const connection = await ctx.services.db.integrationConnections.getIntegrationConnection('GoogleTracking', brandId)
  if (!connection) {
    return null
  }
  if (connection.data.kind !== 'GoogleTracking') {
    return null
  }
  const client = new GoogleAnalyticsClient({
    propertyId: connection.data.data.propertyId,
    token: {
      accessToken: connection.data.data.token.accessToken,
      refreshToken: connection.data.data.token.refreshToken,
      expiresAt: connection.data.data.token.expiresAt,
    },
    clientId: ctx.env.secrets.GoogleOauthClientId,
    clientSecret: ctx.env.secrets.GoogleOauthClientSecret,
  })
  try {
    const result = await client.refreshToken()
    if (result.didRefresh) {
      console.log('did refresh', result)
      ctx.services.db.integrationConnections.updateToken('GoogleTracking', brandId, result.token, result.expiresAt)
    }
  } catch (e) {
    console.error('Failed to refresh token', e)
  }
  return client
}