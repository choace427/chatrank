export type Env = {
  tier: 'development' | 'production'
  secrets: {
    OpenAIKey: string
    FreeToolsOpenAIKey: string
    GeminiApiKey: string
    GoogleOauthClientSecret: string
    GoogleOauthClientId: string
    CookieSigningSecret: string
    PostgresConnectionString: string
    StripeApiKey: string
  },
  config: {
    AgentOsUrl: string
  },
}

export const getEnv = (env: Record<string, unknown>): Env => {
  return {
    tier: env.WRANGLER_ENV as 'development' | 'production',
    secrets: {
      OpenAIKey: env.OPENAI_API_KEY as string,
      FreeToolsOpenAIKey: env.FREE_TOOLS_OPENAI_API_KEY as string,
      GeminiApiKey: env.GOOGLE_GEMINI_API_KEY as string,
      GoogleOauthClientSecret: env.GOOGLE_OAUTH_CLIENT_SECRET as string,
      GoogleOauthClientId: env.GOOGLE_OAUTH_CLIENT_ID as string,
      CookieSigningSecret: env.COOKIE_SIGNING_SECRET as string,
      PostgresConnectionString: env.PG_CONNECTION_STRING as string,
      StripeApiKey: env.STRIPE_API_KEY as string
    },
    config: {
      AgentOsUrl: env.AGENT_OS_URL as string
    }
  }
}
