const getCacheKey = (namespace: string, key: string, version: number) => `DBCACHE://${namespace}:${version}:${key}`
const wrap = <T>(value: T) => JSON.stringify({ value })
const unwrap = <T>(value: string) => (JSON.parse(value) as { value: T }).value

export interface KvCache {
  get(key: string): Promise<string | undefined>
  put(key: string, value: string, options: { expirationTtl?: number }): Promise<void>
  delete(key: string): Promise<void>
}

type Options = {
  ttl?: number
}

type NamespaceOptions = {
  ttl?: number
  version?: number
}

export const dbCache = (cache: KvCache, namespace: string, namespaceOptions?: NamespaceOptions) => {
  const { ttl: namespaceTtl, version } = namespaceOptions ?? {}
  const versionNumber = version ?? 0
  return {
    async access<T>(key: string, reader: () => Promise<T>, options?: Options) {
      const cacheKey = getCacheKey(namespace, key, versionNumber)
      const cached = await cache.get(cacheKey)
      if (cached) {
        return unwrap<T>(cached)
      }
      const result = await reader()
      await cache.put(cacheKey, wrap(result), { expirationTtl: options?.ttl ?? namespaceTtl })
      return result
    },
    async update<T>(key: string, updater: () => Promise<T>, options?: Options) {
      const cacheKey = getCacheKey(namespace, key, versionNumber)
      const result = await updater()
      await cache.put(cacheKey, wrap(result), { expirationTtl: options?.ttl ?? namespaceTtl })
      return result
    },
    async delete(key: string) {
      return cache.delete(getCacheKey(namespace, key, versionNumber))
    }
  }
}

export type DbCache = ReturnType<typeof dbCache>
