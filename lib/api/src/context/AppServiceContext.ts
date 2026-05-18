import type { Database } from '@chatrank/db'
import type { AbstractAI } from '@chatrank/prompts'
import type { Tavily } from '@chatrank/integrations'
import type { Session, UserSession } from './session'
import type { Stripe } from 'stripe'
import type { Env } from './env'
import type { AppLoadContext } from '@remix-run/cloudflare'
import { ChatrankWebappCache } from './ChatrankWebappCache'

export interface Services {
  openAi: AbstractAI
  gptGeneralLow: AbstractAI
  gptReasoningFast: AbstractAI
  gptReasoningMedium: AbstractAI
  gemini: AbstractAI
  db: Database
  readDb: Database
  cache: KVNamespace
  tavily: Tavily
  stripe: Stripe
  webappCache: ChatrankWebappCache
}

export interface Auth {
  session: Session
  getUserSessionOrRedirect: () => UserSession
  getUserSessionOrNoAuth: () => UserSession
}

export interface AppServerContext {
  env: Env
  services: Services
  auth: Auth
}

export interface TPRCContext extends AppServerContext {
  request: Request
  cloudflareContext: AppLoadContext
}