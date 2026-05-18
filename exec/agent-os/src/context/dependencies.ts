import { OpenAI, Gemini, SerpWow, Tavily, MozApi } from '@chatrank/integrations'
import { connectServerless } from '@chatrank/db'
import { ChatrankWebappCache } from '@chatrank/api'
import type { Env } from './env'

export type Dependencies = ReturnType<typeof loadDependencies>

const dummyCache = {
  get: async (key: string) => {
    return undefined
  },
  put: async (key: string, value: any) => {
    return undefined
  },
  delete: async (key: string) => {
    return undefined
  },
}

type ExtraOptions = {
  openAIApiKey?: string
}

export const loadDependencies = (env: Env, cacheSetting: 'cache' | 'noCache' = 'cache', extraOptions: ExtraOptions = {}) => {
  const cache = cacheSetting === 'cache' ? env.agentos_cache : dummyCache
  const writeDb = connectServerless(env.PG_CONNECTION_STRING)
  const readDb = connectServerless(env.PG_READ_CONNECTION_STRING)
  const tavily = new Tavily(env.TAVILY_API_KEY, cache)
  const openaiApiKey = extraOptions.openAIApiKey || env.OPENAI_API_KEY
  const gptGeneralHigh = new OpenAI(openaiApiKey, cache, {
    embeddings: 'text-embedding-3-small',
    jsonCompletion: 'gpt-4.1',
    textCompletion: 'gpt-4.1',
    webSearchModel: 'gpt-4o-search-preview',
  })
  return {
    gptGeneralHigh,
    gptGeneralLow: new OpenAI(openaiApiKey, cache, {
      embeddings: 'text-embedding-3-small',
      jsonCompletion: 'gpt-4o-mini',
      textCompletion: 'gpt-4o-mini',
      webSearchModel: 'gpt-4o-mini-search-preview',
    }),
    gemini: new Gemini(env.GOOGLE_GEMINI_API_KEY, cache),
    serpwow: new SerpWow(env.SERPWOW_API_KEY),
    moz: new MozApi(env.MOZ_API_KEY, cache),
    db: {
      db: writeDb,
      readDb,
    },
    tavily,
    webappCache: new ChatrankWebappCache(
      readDb,
      writeDb,
      env.chatrankworkercache,
      gptGeneralHigh,
      tavily,
    ),
    config: {
      ScraperUserAgent: 'ChatRankBot',
    },
  }
}
