import { MozSiteMetricsResponse, MozSiteMetrics } from './types'
import type { Cache } from '../util/cache'

const ensureHttps = (url: string) => url.startsWith('http') ? url : `https://${url}`
const ensureEndSlash = (url: string) => url.endsWith('/') ? url : `${url}/`
const formatUrl = (url: string) => ensureEndSlash(ensureHttps(url))
const cacheKey = (url: string) => `moz:${formatUrl(url)}`

export class MozApi {
  constructor(private apiKey: string, private cache: Cache) {}
  async getSiteAuthorities(urls: string[]): Promise<Record<string, MozSiteMetrics>> {
    const cachedValuesRaw = await Promise.all(urls.map(url => ({
      value: this.cache.get(cacheKey(url)),
      url,
    })))
    const cachedValues: MozSiteMetrics[] = []
    const lookup = new Map<string, MozSiteMetrics>()
    for (const { value, url } of cachedValuesRaw) {
      if (value !== null) {
        const parsed = MozSiteMetrics.safeParse(value)
        if (parsed.success) {
          cachedValues.push(parsed.data)
          lookup.set(url, parsed.data)
        }
      }
    }

    const neededUrls = urls.filter(url => !lookup.has(url))

    if (neededUrls.length > 0) {
      const data = await fetch('https://api.moz.com/jsonrpc', {
        method: 'POST',
        headers: {
          'x-moz-token': this.apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: crypto.randomUUID(),
          method: 'data.site.metrics.fetch.multiple', 
          params: {
            data: {
              site_queries: urls.map(url => ({
                query: url,
                scope: 'url',
              }))
            }
          }
        })
      })
      const raw = await data.json()
      const result = MozSiteMetricsResponse.parse(raw)
      for (const { site_metrics } of result.result.results_by_site) {
        cachedValues.push(site_metrics)
        const page = formatUrl(site_metrics.page)
        lookup.set(page, site_metrics)
        this.cache.put(cacheKey(page), JSON.stringify(site_metrics))
      }
    }
    
    return Object.fromEntries(lookup)
  }
}