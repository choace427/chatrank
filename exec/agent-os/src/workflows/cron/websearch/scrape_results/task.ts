import type { SelectAnalyticsPrompt, SelectBrand, InsertAnalyticsRankCitation } from "@chatrank/db"
import type { Dependencies } from "~/context/dependencies"
import { Semaphore } from "@chatrank/util"
import { computeSnippets } from './computeSnippets'
import { fetchAndParse } from './fetchAndParse'
import type { Logger } from 'pino'

type ScrapeResultsTaskParams = {
  dependencies: Dependencies
  prompt: SelectAnalyticsPrompt
  brand: SelectBrand
  date: string
  slice: { base: number, value: number }
  logger: Logger
}

export const scrapeResults = (params: ScrapeResultsTaskParams) => {
  return async () => {
    const { dependencies, prompt, date, logger } = params
    const { db: { db }, gptGeneralLow } = dependencies
    const { base, value } = params.slice

    // Query list of web results for the prompt
    const webResults = await db.pipeline.rankWebResults.listByDateAndPromptId(date, prompt.id)

    // Parse citations
    const allResultsPromises: Promise<void>[] = []
    const semaphore = new Semaphore(8)
    let i = 0
    for (const result of webResults) {
      if (((i++) % base) !== value) {
        continue
      }

      try {
        await semaphore.acquire()
        allResultsPromises.push((async () => {
          try {
            const pageContent = await fetchAndParse(result.url)
            if (!pageContent.ok) return
            const websiteMarkdown = pageContent.markdown
            const snippets = await computeSnippets({ ai: gptGeneralLow, websiteMarkdown, prompt: prompt.prompt })
            if (!snippets) return
            await db.pipeline.rankWebResults.updateSnippet(result.id, snippets, pageContent.url)
          } catch (e) {
            logger.error(`Failed to update ${result.url}`, e)
          }
          semaphore.release()
        })())
      } catch (error) {
        logger.error(error)
      }
    }
  }
}