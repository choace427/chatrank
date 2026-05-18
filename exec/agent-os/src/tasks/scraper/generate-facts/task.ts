import { SelectBrand } from "@chatrank/db"
import type { Dependencies } from "~/context/dependencies"
import { Logger } from 'pino'
import { scraper } from '@chatrank/prompts'

type Fact = {
  question: string
  fact: string
  snippet: string
}

type GenerateFactsTaskParams = {
  dependencies: Dependencies
  url: string
  isBotScrapable: boolean
  brand: SelectBrand
  logger: Logger
  jobTaskId: string
}

/**
 * Generates facts from a page's latest snapshot
 * 
 * @param params Parameters for generating facts
 * @returns A function that generates facts when called
 */
export function generateFacts(
  params: GenerateFactsTaskParams
): () => Promise<void> {
  return async () => {
    const { dependencies, url, brand, logger, jobTaskId } = params
    const { db } = dependencies
  
    // Fetch the page from database
    logger.info(`Fetching page for ${url}`)
    const page = await db.db.scraper.pages.loadByUrl(url, brand.id)
    if (!page) {
      logger.error(`Page not found in database: ${url}`)
      return
    }
    
    // Get the latest snapshot for the page
    logger.info(`Fetching latest snapshot for ${url}`)
    const snapshot = await db.db.scraper.snapshots.getLatestForPage(page.id, brand.id)
    if (!snapshot) {
      logger.error(`No snapshot found for page: ${url}`)
      return
    }

    if (snapshot.createdByJobTaskId !== jobTaskId) {
      logger.info(`Snapshot ${snapshot.id} was not created by this job task, meaning snapshot hasn't changed, skipping`)
      return
    }
    
    // Generate facts from the snapshot's markdown content
    logger.info(`Extracting facts from snapshot for ${url}`)
    const extractedFacts = await scraper.summarization.getMarkdownFacts(
      dependencies.gptGeneralLow, 
      snapshot.markdown
    )
    
    if (extractedFacts.length === 0) {
      logger.info(`No facts extracted from ${url}`)
      return
    }
    
    logger.info(`Extracted ${extractedFacts.length} facts from ${url}`)
    
    // Generate embeddings for each fact
    const factsWithEmbeddings = await Promise.all(
      extractedFacts.map(async (fact: Fact) => {
        // Generate embeddings for question and snippet
        const result = await dependencies.gptGeneralLow.getEmbeddings([fact.question, fact.snippet])
        const [[, questionEmbedding], [, snippetEmbedding]] = result.results
        
        return {
          brandId: brand.id,
          organizationId: brand.organizationId,
          pageId: page.id,
          snapshotId: snapshot.id,
          isLatest: snapshot.isLatest,
          question: fact.question,
          questionEmbedding,
          fact: fact.fact,
          snippet: fact.snippet,
          snippetEmbedding
        }
      })
    )
    
    // Save facts to database
    logger.info(`Saving ${factsWithEmbeddings.length} facts to database for ${url}`)
    await db.db.scraper.facts.createBatch(factsWithEmbeddings)
    
    logger.info(`Successfully generated facts for ${url}`)
  }
}