import stringify from "json-stringify-deterministic"

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms))

export interface Cache {
  get(key: string): Promise<string | undefined>
  put(key: string, value: string): Promise<void>
  delete(key: string): Promise<void>
}

async function sha256(message: string): Promise<string> {
  // encode as UTF-8
  const msgBuffer = new TextEncoder().encode(message);                    

  // hash the message
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);

  // convert ArrayBuffer to Array
  const hashArray = Array.from(new Uint8Array(hashBuffer));

  // convert bytes to hex string                  
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join(''); 
  return hashHex;
}

type PendingPayload = {
  ts: number
}

const cache = async <Req, Res>(
  cacheEngine: Cache,
  key: string,
  force: boolean,
  request: Req,
  passthrough: (req: Req) => Promise<Res>,
  waitForPending: number = 3_000
): Promise<Res> => {
  const cached = await cacheEngine.get(key)
  if (cached && !force) {
    return JSON.parse(cached)
  }

  const pendingKey = `pending::${key}`
  const pendingCached = await cacheEngine.get(pendingKey)
  // if there's another request in flight, wait for that one to resolve before
  // 'giving up'
  if (pendingCached && !force) {
    const { ts } = JSON.parse(pendingCached) as PendingPayload
    const timeoutAt = ts + waitForPending
    while (Date.now() < timeoutAt && Number.isFinite(timeoutAt)) {
      await sleep(100)
      const cached = await cacheEngine.get(key)
      if (cached) {
        return JSON.parse(cached)
      }
    }
  }
  const pending: PendingPayload = { ts: Date.now() }
  await cacheEngine.put(pendingKey, JSON.stringify(pending))
  const result = await passthrough(request)
  await cacheEngine.put(key, JSON.stringify(result))
  return result
}

const computeCacheKey = <Req>(request: Req): Promise<string> => {
  return sha256(stringify(request))
}

export const invalidate = async (cacheEngine: Cache, key: string) => {
  await Promise.all([
    cacheEngine.delete(key),
    cacheEngine.delete(`pending::${key}`)
  ])
}

const clearHeaders = (request: RequestInit) => {
  const reqCopy = { ...request }
  if (reqCopy.headers) {
    reqCopy.headers = {}
  }
  return reqCopy
}

// increment if you change logic with the cache callback as it'll invalidate
// all values
const version = 1
export const cacheFetchJSON = async <Res>(
  cacheEngine: Cache,
  url: string,
  options: RequestInit,
  cacheOptions?: { key?: string; force?: boolean; seed?: string },
): Promise<{ result: Res; headers: Record<string, string>; key: string }> => {
  const request = { url, options, seed: cacheOptions?.seed }
  const cacheRequest = { ...request, options: clearHeaders(request.options) }
  const key = cacheOptions?.key || await computeCacheKey(cacheRequest)
  const {
    result,
    headers,
  } = await cache(cacheEngine, `${key}::${version}`, !!cacheOptions?.force, request, async () => {
    const result = await fetch(url, options)
    return {
      result: await result.json() as Res,
      headers: Object.fromEntries(result.headers.entries()),
    }
  })
  return {
    result,
    headers,
    key,
  }
}

export const stubCache: Cache = {
  get: () => Promise.resolve(undefined),
  put: () => Promise.resolve(),
  delete: () => Promise.resolve(),
}