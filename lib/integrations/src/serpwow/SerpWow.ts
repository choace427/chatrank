import { z } from 'zod'

const SearchResultsSchema = z.object({
  organic_results: z.array(z.object({
    position: z.number().optional(),
    title: z.string().optional(),
    snippet: z.string().optional(),
    source: z.string().optional(),
    link: z.string().optional(),
    displayed_link: z.string(),
  })).optional(),
})

type SearchResults = z.infer<typeof SearchResultsSchema>

const TrendsTimeseriesResultsSchema = z.object({
  interest_over_time: z.object({
    averages: z.array(z.object({
      query: z.string(),
      value: z.number(),
    })),
    timeline_data: z.array(z.object({
      date: z.string(),
      timestamp: z.string(), // unix timestamp in seconds
      values: z.array(z.object({
        query: z.string(),
        value: z.string(),
        extracted_value: z.number(),
      })),
    })),
  }),
})

type TrendsTimeseriesResults = z.infer<typeof TrendsTimeseriesResultsSchema>

export class SerpWow {
  constructor(private apiKey: string) {}

  async search(query: string, engine: string): Promise<SearchResults> {
    const res = await fetch(`https://www.searchapi.io/api/v1/search?api_key=${this.apiKey}&q=${query}&engine=${engine}`)
    const raw = await res.json()
    const parsed = SearchResultsSchema.safeParse(raw)
    if (!parsed.success) {
      throw new Error('Failed to parse search results ' + JSON.stringify(parsed.error.issues))
    }
    return parsed.data
  }

  async getTrendsTimeseries(items: string[]): Promise<TrendsTimeseriesResults> {
    const itemsArg = items.map(item => encodeURIComponent(item)).join(',')
    const args = [
      `api_key=${this.apiKey}`,
      `engine=google_trends`,
      `q=${itemsArg}`,
      `data_type=TIMESERIES`,
      `time=${encodeURIComponent('today 12-m')}`,
    ].join('&')
    const res = await fetch(`https://www.searchapi.io/api/v1/search?${args}`)
    const raw = await res.json()
    const parsed = TrendsTimeseriesResultsSchema.safeParse(raw)
    if (!parsed.success) {
      throw new Error('Failed to parse trends timeseries results ' + JSON.stringify(parsed.error.issues))
    }
    return parsed.data
  }
}