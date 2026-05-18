import { z } from 'zod'

type CacheOptions = {
  ttlMilliseconds?: number
  since?: number
  version: string
}

const CacheMetadata = z.object({
  updatedAt: z.number().optional(),
})

type CacheMetadata = z.infer<typeof CacheMetadata>

type ReadThroughCacheReadResult<T> = {
  ok: false
  error: any
} | {
  ok: true
  value: T
  metadata: CacheMetadata
}

const optionsToPutOptions = (
  callerOptions?: CacheOptions
): KVNamespacePutOptions => {
  return {
    metadata: JSON.stringify({
      updatedAt: Date.now(),
    } satisfies CacheMetadata),
    expirationTtl: callerOptions?.ttlMilliseconds ? Math.floor(callerOptions.ttlMilliseconds / 1000) : undefined,
  }
}

const optionsToGetOptions = (
  callerOptions?: CacheOptions
): KVNamespaceGetOptions<'text'> => {
  return {
    type: 'text',
    cacheTtl: callerOptions?.ttlMilliseconds ? Math.floor(callerOptions.ttlMilliseconds / 1000) : undefined,
  }
}

export abstract class ReadThroughCache {
  constructor(
    private cache: KVNamespace
  ) {}

  protected abstract namespace: string

  private getKey(objectKey: string, { version }: { version: string }) {
    return `${this.namespace}/${objectKey}@${version}`
  }

  protected async delete(objectKey: string, { version }: { version: string }) {
    await this.cache.delete(this.getKey(objectKey, { version }))
  }

  protected async readThroughNonNull<T extends z.ZodType>(
    objectKey: string,
    schema: T,
    readthrough: () => Promise<z.infer<T>>,
    options: CacheOptions
  ) {
    const res = await this.readThrough(objectKey, schema, readthrough, options)
    if (!res) {
      throw new Error('Read through failed')
    }
    return res
  }

  protected async readThrough<T extends z.ZodType>(
    objectKey: string,
    schema: T,
    readthrough: () => Promise<z.infer<T> | null>,
    options: CacheOptions
  ) {
    try {
      const key = this.getKey(objectKey, options)
      const readResult = await this.read(key, schema, options)
      if (readResult.ok) {
        return readResult.value
      }
      return this.update(objectKey, schema, readthrough, options)
    } catch (error) {
      console.error('Error reading from cache', error)
      return null
    }
  }

  protected async update<T extends z.ZodType>(
    objectKey: string,
    schema: T,
    readthrough: () => Promise<z.infer<T> | null>,
    options: CacheOptions
  ) {
    const key = this.getKey(objectKey, options)
    try {
      const value = await readthrough()
      if (value) {
        const parsed = schema.safeParse(value)
        if (parsed.success) {
          await this.cache.put(key, JSON.stringify(parsed.data), optionsToPutOptions(options))
        }
      }
      return value
    } catch (error) {
      console.error('Error updating cache', error)
      return null
    }
  }

  private async read<T extends z.ZodType>(
    objectKey: string,
    schema: T,
    options: CacheOptions
  ): Promise<ReadThroughCacheReadResult<z.infer<T>>> {
    const key = this.getKey(objectKey, options)
    try {
      const { value: rawValue } = await this.cache.getWithMetadata(key, optionsToGetOptions(options))
      if (!rawValue) {
        return { ok: false, error: new Error('Cache value not found') }
      }
      const value = schema.safeParse(JSON.parse(rawValue))
      if (!value.success) {
        return { ok: false, error: new Error('Invalid cache value') }
      }
      return { ok: true, value: value.data, metadata: { updatedAt: Date.now() } }
    } catch (error) {
      console.error('Error reading from cache', error)
      return { ok: false, error }
    }
  }
}