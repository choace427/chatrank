import { SearchAPI, SearchAPIInterface } from "@chatrank/prompts"
import { cacheFetchJSON, type Cache } from '../util/cache'

const toCamelCase = (str: string) => {
  return str.replace(/_([a-z])/g, (g) => g[1].toUpperCase())
}

const camelCaseKeys = (obj: Record<string, unknown>): Record<string, unknown> => {
  return Object.fromEntries(Object.entries(obj).map(([key, value]) => {
    if (Array.isArray(value)) {
      return [toCamelCase(key), value.map((v) => typeof v === 'object' ? camelCaseKeys(v as Record<string, unknown>) : v)]
    }
    if (typeof value === 'object' && value !== null) {
      return [toCamelCase(key), camelCaseKeys(value as Record<string, unknown>)]
    }
    return [toCamelCase(key), value]
  }))
}

const toKebabCase = (str: string) => {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase()
}

const kebabCaseKeys = (obj: Record<string, unknown>): Record<string, unknown> => {
  return Object.fromEntries(Object.entries(obj).map(([key, value]) => {
    if (Array.isArray(value)) {
      return [toKebabCase(key), value.map((v) => typeof v === 'object' ? kebabCaseKeys(v as Record<string, unknown>) : v)]
    }
    if (typeof value === 'object' && value !== null) {
      return [toKebabCase(key), kebabCaseKeys(value as Record<string, unknown>)]
    }
    return [toKebabCase(key), value]
  }))
}

export class Tavily implements SearchAPI {
  constructor(
    private apiKey: string,
    private cache: Cache,
  ) {}

  async search(query: SearchAPIInterface['Search']['Request']): Promise<SearchAPIInterface['Search']['Response']> {
    const body = await cacheFetchJSON(this.cache, `https://api.tavily.com/search`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...kebabCaseKeys(query), api_key: this.apiKey }),
    })    
    const raw = camelCaseKeys(body.result as Record<string, unknown>) as SearchAPIInterface['Search']['Response']

    // ensure all k/vs are defined
    return {
      answer: raw.answer ?? '',
      query: raw.query ?? '',
      responseTime: raw.responseTime ?? 0,
      images: raw.images ?? [],
      results: (raw.results ?? []).map((item) => ({
        title: item.title ?? '',
        url: item.url ?? '',
        content: item.content ?? '',
        rawContent: item.rawContent ?? '',
        score: item.score ?? 0,
        publishedDate: item.publishedDate ?? '',
      }))
    }
  }
}