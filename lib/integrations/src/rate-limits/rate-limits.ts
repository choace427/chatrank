import { type Cache } from '../util/cache'

const namespaceKey = (key: string) => `chatrank-rate-limits:${key}`

const limitKeys = ['openai'] as const
type LimitKey = typeof limitKeys[number]

const setSleepUntil = async (
  limitKey: LimitKey,
  sleepUntil: number,
  cacheEngine: Cache
): Promise<void> => {
  const existing = Number(await cacheEngine.get(namespaceKey(limitKey)))
  if (existing > sleepUntil) return
  await cacheEngine.put(namespaceKey(limitKey), String(sleepUntil))
}

const setSleepFor = async (
  limitKey: LimitKey,
  sleepFor: number,
  cacheEngine: Cache
): Promise<void> => {
  await setSleepUntil(limitKey, Date.now() + sleepFor, cacheEngine)
}

const isServiceSleeping = async (
  limitKey: LimitKey,
  cacheEngine: Cache
): Promise<boolean> => {
  const sleepUntil = Number(await cacheEngine.get(namespaceKey(limitKey)))
  return sleepUntil > Date.now()
}

const isSleeping = async (
  cacheEngine: Cache
): Promise<boolean> => {
  const values = await Promise.all(limitKeys.map((key) => isServiceSleeping(key, cacheEngine)))
  return values.some(Boolean)
}

export const RateLimits = {
  isSleeping,
  isServiceSleeping,
  setSleepUntil,
  setSleepFor,
}
