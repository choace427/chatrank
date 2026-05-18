import { useEffect, useRef, createContext, useMemo, useCallback, useContext } from 'react'
import mixpanel from 'mixpanel-browser'
import { useLocation } from 'react-router'
import { Event } from './events'

import { useNullableBrandAndOrganization, useMe } from "~/services/session/useSession"

const key = '64dfed5498921c4b492e8060f92ac80c'

type TrackingContext = {
  path: string
  rawPath: string
  search: string
  hash: string
  brandId: string | null | undefined
  organizationId: string | null | undefined
  plan: string | null | undefined
  isAgency: boolean
  managedByAgencyId: string | null | undefined
}

const MixpanelContext = createContext<TrackingContext | null>(null)

export const MixpanelTracking = ({ children }: { children: React.ReactNode }) => {
  const user = useMe()
  const { brand, organization } = useNullableBrandAndOrganization()
  const loaded = useRef(false)
  const queue = useRef<(() => void)[]>([])
  const location = useLocation()

  const tracking = useMemo(() => {
    const parsedPath = location.pathname.split('/').map(segment => {
      if (segment.match(/_[a-zA-Z0-9]{16}/)) {
        return segment.replace(/(.*)_[a-zA-Z0-9]{16}/, ':$1')
      }
      return segment
    }).join('/')
    return {
      path: parsedPath,
      rawPath: location.pathname,
      search: location.search,
      hash: location.hash,
      brandId: brand?.id,
      organizationId: organization?.id,
      plan: organization?.plan,
      isAgency: !!organization?.isAgency,
      managedByAgencyId: organization?.managedByAgencyId,
    } satisfies TrackingContext
  }, [location.pathname, location.search, location.hash, brand?.id, organization?.id, organization?.plan, organization?.isAgency, organization?.managedByAgencyId])

  useEffect(() => {
    
    const trackPageView = () => {
      mixpanel.track('pageview', tracking)
    }
    if (!loaded.current) {
      queue.current.push(trackPageView)
    } else {
      trackPageView()
    }
  }, [location, tracking])

  useEffect(() => {
    mixpanel.init(key, {
      track_pageview: true,
      persistence: "localStorage",
      record_sessions_percent: 100,
    });
    mixpanel.identify(user.id)
    mixpanel.people.set({
      '$name': user.name,
      '$email': user.email,
      'application': 'webapp',
    })
    loaded.current = true
    console.log('Mixpanel loaded')
  }, [user])

  return (
    <MixpanelContext.Provider value={tracking}>
      {children}
    </MixpanelContext.Provider>
  )
}

export const useMixpanel = () => {
  const context = useContext(MixpanelContext)

  const track = useCallback(<Key extends keyof Event>(event: Key, properties?: Event[Key]) => {
    if (!context) {
      // mixpanel is not initialized - dev
      return
    }
    mixpanel.track(event, {
      ...context,
      ...properties,
    })
  }, [context])

  return {
    track,
  }
}
