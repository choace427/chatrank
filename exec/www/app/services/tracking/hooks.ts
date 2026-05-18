import { isFeatureEnabled } from '@chatrank/tracking'
import { create } from 'zustand'

const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined'

// create a store with all feature flag values as an object
interface Flags {
  values: Record<string, boolean>
  getFlag: (key: string) => boolean | undefined
}
export const useFlagStore = create<Flags>()((set, get) => ({
  values: {},
  getFlag(key: string) {
    if (!isBrowser) return undefined
    const values = get().values
    if (values[key] !== undefined) return values[key]
    const value = isFeatureEnabled(key)
    console.log('getting flag', key, value)
    if (value === undefined) return undefined
    set((state) => ({ values: { ...state.values, [key]: value } }))
    return value
  },
}))

type FlagKey = 'enableTopics'

export const useFlagEnabled = (flag: FlagKey, defaultValue: boolean) => {
  const store = useFlagStore(store => store.getFlag(flag))
  return store === undefined ? defaultValue : store
}
