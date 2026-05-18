import { useCallback, useState, useEffect } from 'react'
import { z } from 'zod'

const makeNamespace = (ns: string) => (key: string) => `storage::${ns}::${key}`

const loadLocalStorageState = <T>(
  key: string,
  schema: z.ZodType<T>,
  initialValue: T
): T => {
  try {
    const savedValue = localStorage.getItem(key)
    if (!savedValue) {
      localStorage.setItem(key, JSON.stringify(initialValue))
      return initialValue
    }

    const parsed = schema.safeParse(JSON.parse(savedValue))
    if (parsed.success) {
      return parsed.data
    }

    console.error('Error parsing localStorage item:', parsed.error)
    localStorage.setItem(key, JSON.stringify(initialValue))
    return initialValue
  } catch (e) {
    console.error('Error reading from localStorage:', e)
    return initialValue
  }
}

const setLocalStorageState = <T>(key: string, value: T) => {
  localStorage.setItem(key, JSON.stringify(value))
}

export function makeLocalStorageHook<T>(
  namespace: string,
  schema: z.ZodType<T>,
  key: string = 'value'
) {
  const ns = makeNamespace(namespace)
  const storageKey = ns(key)

  return function useLocalStorage(initialValue: T) {
    const [value, setValue] = useState<T>(() => {
      return loadLocalStorageState(storageKey, schema, initialValue)
    })

    const setLocalStorageValue = useCallback(
      (newValue: T) => {
        setValue(newValue)
        setLocalStorageState(storageKey, newValue)

        // Notify other tabs/windows
        window.dispatchEvent(
          new StorageEvent('storage', {
            key: storageKey,
            newValue: JSON.stringify(newValue),
            storageArea: window.localStorage,
          })
        )
      },
      []
    )

    useEffect(() => {
      const listener = (ev: StorageEvent) => {
        if (ev.storageArea === window.localStorage && ev.key === storageKey) {
          try {
            const newValue = ev.newValue ? JSON.parse(ev.newValue) : null
            const parsed = schema.safeParse(newValue)
            if (parsed.success) {
              setValue(parsed.data)
            } else {
              console.error('Error parsing storage event value:', parsed.error)
            }
          } catch (e) {
            console.error('Error handling storage event:', e)
          }
        }
      }

      window.addEventListener('storage', listener)
      return () => window.removeEventListener('storage', listener)
    }, [])

    return [value, setLocalStorageValue] as const
  }
}
