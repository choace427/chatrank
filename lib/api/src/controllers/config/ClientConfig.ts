import type { Env } from '../../context/env'

export type ClientConfig = Pick<Env['config'], 'AgentOsUrl'> & Pick<Env, 'tier'> & {
  WWWUrl: string
  AdminUrl: string
  AppUrl: string
  APIUrl: string
}

export const toClientConfig = (env: Env): ClientConfig => ({
  AgentOsUrl: env.config.AgentOsUrl,
  WWWUrl: env.tier === 'development' ? 'http://localhost:5550' : 'https://chatrank.ai',
  AdminUrl: env.tier === 'development' ? 'http://localhost:5550' : 'https://chatrank.ai',
  APIUrl: env.tier === 'development' ? 'http://localhost:5560' : 'https://chatrank.ai',
  AppUrl: env.tier === 'development' ? 'http://localhost:5560' : 'https://app.chatrank.ai',
  tier: env.tier,
})
