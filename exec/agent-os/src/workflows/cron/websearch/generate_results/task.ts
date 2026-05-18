import { InsertPipelineRankWebResult, SelectAnalyticsPrompt, SelectBrand } from "@chatrank/db"
import type { Logger } from 'pino'
import type { Dependencies } from "~/context/dependencies"
import { whatsMissing } from '@chatrank/util'

type GenerateQueriesTaskParams = {
  dependencies: Dependencies
  prompt: SelectAnalyticsPrompt
  brand: SelectBrand
  date: string
  isCurrent: boolean
  engines: string[]
  logger: Logger
}

export const generateQueryResponsesTask = (params: GenerateQueriesTaskParams) => {
  return async () => {
    const { dependencies, prompt, date, engines, brand, isCurrent, logger } = params
    const { db: { db }, serpwow } = dependencies

    const queries = await db.pipeline.rankWebQueries.listByDateAndPromptId(date, prompt.id)

    // Clean previous runs to ensure we start fresh
    await db.pipeline.rankWebResults.cleanForRun(date, prompt.id)

    // Generate results 
    let resultsBuffer: InsertPipelineRankWebResult[] = []
    for (const engine of engines) {
     for (const query of queries) {
      // todo add date cutoff
      const start = Date.now()
      const webSearchQuery = isCurrent ? query.query : `before:${date} ${query.query}`
      const results = await serpwow.search(webSearchQuery, engine)
      const organic = results.organic_results ?? []
      const duration = Date.now() - start

      for (const res of organic) {
        let url = res.link
        let title = res.title ?? res.source
        let snippet = res.snippet
        if (!url ) {
          // try to get the link from the display link
          url = (res.displayed_link ?? '').match(/http[^\s]+/)?.[0]
        }

        if (!url || !title) {
          logger.info(`Skipping result due to missing ${whatsMissing({ url, title })}`, res)
          continue
        }

        // todo remove srsltid and other tracking fields from url
        resultsBuffer.push({
          url,
          title,
          snippet: snippet ?? '',
          searchEngine: engine,
          query: query.query,
          webQueryId: query.id,
          organizationId: brand.organizationId,
          promptId: prompt.id,
          brandId: brand.id,
          duration,
          date,
        })

        if (resultsBuffer.length > 30) {
          await db.pipeline.rankWebResults.createBatch(resultsBuffer)
          resultsBuffer = []
        }
      }
     } 
    }
    
    // Store the results
    if (resultsBuffer.length > 0) {
      await db.pipeline.rankWebResults.createBatch(resultsBuffer)
    }
  }
}