import { useSession, ClientSession, useClientConfig } from '@/services/session/useSession'
import type { ClientConfig } from '@chatrank/api'
import { featureFlag as ffLocalStorage } from './localStorage'

const cache = new Map<string, boolean>()
const checkOverride = (flag: string) => {
  if (cache.has(flag)) {
    return cache.get(flag)!
  }
  const searchParams = new URLSearchParams(window.location.search)
  const override = searchParams.get(`flag_${flag}`)
  if (override) {
    if (override === 'on' || override === 'off') {
      ffLocalStorage.set(flag, {
        value: override === 'on',
        timestamp: Date.now(),
      })
      cache.set(flag, override === 'on')
      return override === 'on'
    } else {
      cache.set(flag, override === 'true')
      return override === 'true'
    }
  }

  const localStorageOverride = ffLocalStorage.get(flag)
  if (localStorageOverride) {
    cache.set(flag, localStorageOverride.value)
    return localStorageOverride.value
  }
  return false
}

const flags = {  
  agencyReports: (_session: ClientSession, config: ClientConfig) => {
    return config.tier === 'development'
  },
  aiContextSettings: (_session: ClientSession, config: ClientConfig) => {
    return config.tier === 'development'
  },
  integrationsSettings: (_session: ClientSession, config: ClientConfig) => {
    return config.tier === 'development'
  },
}

export const useFlagEnabled = (flag: keyof typeof flags) => {
  const session = useSession()
  const config = useClientConfig()
  return flags[flag](session, config) || checkOverride(flag)
}

type Props = {
  flag: keyof typeof flags
  children: React.ReactNode
}
export const GuardFlag = ({ flag, children }: Props) => {
  const enabled = useFlagEnabled(flag)
  if (!enabled) {
    return null
  }
  return <>{children}</>
}
