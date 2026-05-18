import { z } from 'zod'

const makeNamespace = (ns: string) => (key: string) => `storage::${ns}::${key}`
const makeStorageItem = <T, D>(namespace: string, schema: z.ZodType<T>, defaultValue: D) => {
  const ns = makeNamespace(namespace)
  return {
    get: (key: string) => {
      try {
        const item = localStorage.getItem(ns(key))
        if (!item) {
          return defaultValue
        }
        return schema.parse(JSON.parse(item))
      } catch (e) {
        console.error('Error parsing localStorage item', e)
        return defaultValue
      }
    },
    set: (key: string, value: T) => {
      localStorage.setItem(ns(key), JSON.stringify(value))
    },
    delete: (key: string) => {
      localStorage.removeItem(ns(key))
    },
  }
}

export const featureFlag = makeStorageItem('featureFlag', z.object({
  value: z.boolean(),
  timestamp: z.number(),
}), null)

  