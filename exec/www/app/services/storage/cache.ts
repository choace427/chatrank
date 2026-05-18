import type { KVNamespace } from '@cloudflare/workers-types';

let workersCache: KVNamespace | null = null

export const getCache = (): KVNamespace => {
  if (!workersCache) {
    throw new Error('workersCache not initialized')
  }
  return workersCache
}

export const initCache = (env: unknown) => {
  console.log('init cache', env)
  const envObj = env as Record<string, unknown>
  envObj.chatrankworkercache as KVNamespace
}