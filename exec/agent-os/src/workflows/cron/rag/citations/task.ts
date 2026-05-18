import type { SelectAnalyticsPrompt, SelectBrand, InsertAnalyticsRankCitation } from "@chatrank/db"
import type { Dependencies } from "~/context/dependencies"
import { parseCitations } from './parseCitations'
import { LazyArrayMap, LazySetMap, Semaphore } from "@chatrank/util"
import { uniqBy } from 'lodash'
import type { Logger } from "pino"

type CleanupCitationsTaskParams = {
  dependencies: Dependencies
  prompt: SelectAnalyticsPrompt
  date: string
}

export const cleanupCitationsTask = (params: CleanupCitationsTaskParams) => {
  return async () => {
    const { dependencies, prompt, date } = params
    const { db: { db } } = dependencies

    // Clear previous runs to ensure we start fresh
    await db.analytics.rankCitations.clearForRun(date, prompt.id)
  }
}

type GenerateCitationsTaskParams = {
  dependencies: Dependencies
  prompt: SelectAnalyticsPrompt
  brand: SelectBrand
  date: string
  slice: { base: number, value: number }
  isCurrent: boolean
  logger: Logger
}

type Article = {
  webSearchQuery: string, // query that sourced the article
  title: string
  url: string
  snippet: string
  searchEngine: string
  webQueryId: string 
}

export const generateCitationsTask = (params: GenerateCitationsTaskParams) => {
  return async () => {
    const { dependencies, prompt, date, brand, isCurrent, slice, logger } = params
    const { db: { db }, gptGeneralLow } = dependencies
    const { base, value } = slice

    if (!isCurrent) return

    // Query list of web results for the prompt
    const webResults = await db.pipeline.rankWebResults.listByDateAndPromptId(date, prompt.id)
    const ragResults = await db.pipeline.rankRagResults.listByDateAndPromptId(date, prompt.id)

    const brandsByGrouping = new LazySetMap<string, string>()
    const articlesByGrouping = new LazyArrayMap<string, Article>()

    for (const webRes of webResults) {
      articlesByGrouping.push(`${webRes.searchEngine}:${webRes.webQueryId}`, {
        webSearchQuery: webRes.query,
        title: webRes.title,
        url: webRes.url,
        snippet: webRes.snippet,
        searchEngine: webRes.searchEngine,
        webQueryId: webRes.webQueryId,
      })
    }

    for (const ragResult of ragResults) {
      for (const brand of ragResult.ranking.results) {
        brandsByGrouping.add(`${ragResult.searchEngine}:${ragResult.webQueryId}`, brand.brand)
      }
    }

    const citationsToProcess = []
    logger.info(`Processing ${articlesByGrouping.size} articles`)
    logger.info(`Processing ${brandsByGrouping.size} brands`)
    for (const key of articlesByGrouping.keys()) {
      const brands = [...brandsByGrouping.get(key).values()]
      const articles = uniqBy(articlesByGrouping.get(key), 'url')
      if (!brands.length || !articles.length) {
        logger.info(`Skipping ${key} with ${brands.length === 0 ? 'no brands' : ''} ${articles.length === 0 ? 'no articles' : ''}`)
        continue
      }
      for (const article of articles) {
        citationsToProcess.push({
          key: `${key}:${article.url}`,
          article,
          brands,
        })
      }
    }

    citationsToProcess.sort((a, b) => a.key.localeCompare(b.key))

    logger.info(`Processing ${citationsToProcess.length} articles`)
    const semaphore = new Semaphore(5)
    let resultBuffer: InsertAnalyticsRankCitation[] = []
    for (let i = 0; i < citationsToProcess.length; i++) {
      const { article, brands } = citationsToProcess[i]
      // check each lookup, skip if not present
      if ((i % base) !== value) continue

      if (!article.title || !article.url || !article.snippet) {
        logger.info(`Skipping ${article.url} with ${article.title} ${article.snippet}`)
        continue
      }
      
      await semaphore.withAcquire(async () => {
        resultBuffer.push(await parseCitations({
          ai: gptGeneralLow,
          webSearchQuery: article.webSearchQuery,
          searchResult: article,
          brandId: brand.id,
          organizationId: brand.organizationId,
          promptId: prompt.id,
          date,
          prompt: prompt.prompt,
          brands,
          searchEngine: article.searchEngine,
        }))

        if (resultBuffer.length >= 30) {
          const copy = [...resultBuffer]
          resultBuffer = []
          await db.analytics.rankCitations.createBatch(copy)
        }
      })
    }

    logger.info(`Inserting ${resultBuffer.length} citation results`)
    await db.analytics.rankCitations.createBatch(resultBuffer)
  }
}