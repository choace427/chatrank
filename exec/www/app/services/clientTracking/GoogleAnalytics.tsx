import { useSearchParams, useLocation } from '@remix-run/react';
import { useCallback, createContext, useContext, useState, useEffect } from 'react';
import { gtag, install } from 'ga-gtag';
import TagManager from 'react-gtm-module'

const ids = {
  ads: 'AW-11517542506',
  tagManager: 'GTM-KNRT8N9K',
  events: {
    leadConversion: 'AW-11517542506/xgi5CKrJ7vsZEOqA__Mq',
  }
}

const TrackingContext = createContext<{
  gtag: typeof gtag
} | null>(null);

declare global {
  interface Window {
    dataLayer: any[];
  }
}

type Props = {
  children: React.ReactNode
}

export const GoogleAnalytics = ({ children }: Props) => {
  const [params] = useSearchParams()
  const email = params.get('email')
  const location = useLocation()
  const pagePath = location.pathname

  const [state, setState] = useState<typeof gtag>((...args: any[]) => {
    if (typeof window === 'undefined') {
      return
    }
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push(args)
  })

  useEffect(() => {
    gtag('config', ids.ads, {
      page_path: pagePath,
    })
    install(ids.ads)
    setState(gtag)
  }, [pagePath])

  useEffect(() => {
    if (email) {
      localStorage.setItem('userEmail', email)
    }
  }, [email])

  useEffect(() => {
    TagManager.initialize({
      gtmId: ids.tagManager,
      dataLayer: {
        userEmail: email ?? localStorage.getItem('userEmail'),
      }
    })
  }, [email])

  return (
    <TrackingContext.Provider value={{ gtag: state }}>
      {children}
    </TrackingContext.Provider>
  )
}

const useGoogleAnalytics = (): { gtag: typeof gtag } => {
  const analytics = useContext(TrackingContext)
  if (!analytics) {
    throw new Error('useGoogleAnalytics must be used within a GoogleAnalytics provider')
  }
  return analytics
}

const useConversion = () => {
  const { gtag } = useGoogleAnalytics()
  const conversion = useCallback(() => {
    gtag('event', 'conversion', {
      send_to: ids.events.leadConversion,
    })
  }, [gtag])
  return conversion
}

export const analytics = {
  useConversion,
}
