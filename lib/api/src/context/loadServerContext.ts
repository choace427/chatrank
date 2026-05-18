import { type AppLoadContext, redirect } from "@remix-run/cloudflare";
import { connectServerless } from '@chatrank/db'
import { Stripe } from 'stripe'

import type { AppServerContext } from './AppServiceContext'
import { OpenAI, Gemini, Tavily } from '@chatrank/integrations'
import { getEnv } from './env'
import * as session from './session'
import { ChatrankWebappCache } from './ChatrankWebappCache'

export const loadServerContext = async (
  context: AppLoadContext,
  request: Request | 'service-context'
): Promise<AppServerContext> => {
  const env = getEnv(context)
  const authSession = request === 'service-context' ? session.getBotSession() : await session.loadSession(context, request)
  const readDb = connectServerless(env.secrets.PostgresReadConnectionString)
  const db = connectServerless(env.secrets.PostgresConnectionString)
  const gptGeneralLow = new OpenAI(
    env.secrets.OpenAIKey,
    env.dependencies.workersCache,
    {
      jsonCompletion: 'gpt-4o-mini',
      textCompletion: 'gpt-4o-mini',
      embeddings: 'text-embedding-3-small',
      webSearchModel: 'gpt-4o-mini-search-preview',
    },
  )
  const tavily = new Tavily(env.secrets.TavilyApiKey, env.dependencies.workersCache)
  return {
    env,
    services: {
      openAi: new OpenAI(
        env.secrets.OpenAIKey,
        env.dependencies.workersCache,
        {
          embeddings: 'text-embedding-3-small',
          jsonCompletion: 'gpt-4.1',
          textCompletion: 'gpt-4.1',
          webSearchModel: 'gpt-4o-search-preview',
        },
      ),
      gptGeneralLow,
      gptReasoningFast: new OpenAI(
        env.secrets.OpenAIKey,
        env.dependencies.workersCache,
        {
          jsonCompletion: 'o4-mini',
          textCompletion: 'o4-mini',
          embeddings: 'text-embedding-3-small',
          webSearchModel: 'gpt-4o-mini-search-preview',
        },
      ),
      gptReasoningMedium: new OpenAI(
        env.secrets.OpenAIKey,
        env.dependencies.workersCache,
        {
          jsonCompletion: 'o3',
          textCompletion: 'o3',
          embeddings: 'text-embedding-3-small',
          webSearchModel: 'gpt-4o-mini-search-preview',
        },
      ),
      gemini: new Gemini(
        env.secrets.GeminiApiKey,
        env.dependencies.workersCache
      ),
      db,
      readDb,
      tavily,
      cache: env.dependencies.workersCache,
      stripe: new Stripe(env.secrets.StripeApiKey, {
        // @ts-ignore
        apiVersion: '2025-04-30.basil',
        appInfo: {
          name: 'ChatRank',
          version: '1.0.0',
        },
      }),
      webappCache: new ChatrankWebappCache(
        readDb,
        db,
        env.dependencies.workersCache,
        gptGeneralLow,
        tavily,
      ),
    },
    auth: {
      session: authSession,
      getUserSessionOrNoAuth() {
        if (!authSession || authSession.kind !== 'user') {
          // TODO figure out how to throw a 401
          throw new Error('User session not found')
        }
        return authSession
      },
      getUserSessionOrRedirect: () => {
        if (!authSession || authSession.kind !== 'user') {
          const requestUrl = request === 'service-context' || !request.url ? '/app' : request.url
          throw redirect(`/login?returnUrl=${encodeURIComponent(requestUrl)}`)
        }
        return authSession
      },
    },
  }
}