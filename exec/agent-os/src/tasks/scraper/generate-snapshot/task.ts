import { SelectBrand } from "@chatrank/db"
import type { Dependencies } from "~/context/dependencies"
import { summarize, fetchPage } from '@chatrank/scraper'
import { Logger } from 'pino'

import { generateLoadValidations } from '../generate-validations/load-validations/generate'

type GenerateSnapshotTaskParams = {
  dependencies: Dependencies
  url: string
  isBotScrapable: boolean
  brand: SelectBrand
  logger: Logger
  jobTaskId: string
}

/**
 * Generates a snapshot of a page's content
 * 
 * @param params Parameters for generating the snapshot
 * @returns A function that generates the snapshot when called
 */
export function generateSnapshot(
  params: GenerateSnapshotTaskParams
): () => Promise<void> {
  return async () => {
    const { dependencies, url, brand, logger, jobTaskId } = params
    const { db } = dependencies
  
    // Fetch the page from database
    logger.info(`Fetching page content for ${url}`)
    const fetchResult = await db.db.scraper.pages.loadByUrl(url, brand.id)
    if (!fetchResult) {
      logger.error(`Page not found in database: ${url}`)
      return
    }
    
    const pageId = fetchResult.id
    
    // Fetch the page content
    const pageResult = await fetchPage(url, dependencies)
    if (!pageResult.ok) {
      logger.error(`Failed to fetch page: ${url}`, { error: pageResult.error })
      return
    }
    
    const { markdown, title, response, markdownContentHash } = pageResult.value

    const lastSnapshot = await db.db.scraper.snapshots.getLatestForPage(pageId, brand.id)

    const isChange = markdownContentHash !== lastSnapshot?.contentHashSha256
    if (!isChange) {
      logger.info(`No changes detected for ${url}`)
      return
    }

    // Get response headers and cookies
    const headers: Record<string, string> = {}
    response.headers.forEach((value: string, key: string) => {
      headers[key] = value
    })

    // Generate summary and facts using AI
    logger.info(`Generating summary for ${url}`)
    const { summary, summaryEmbedding, contentEmbedding } = await summarize(markdown, dependencies, logger)
    
    // Create a new snapshot
    logger.info(`Creating snapshot for ${url}`)
    const snapshot = await db.db.scraper.snapshots.create({
      brandId: brand.id,
      organizationId: brand.organizationId,
      url,
      pageId,
      version: lastSnapshot ? lastSnapshot.version + 1 : 1,
      isLatest: true,
      markdown,
      title,
      summary,
      contentHashSha256: markdownContentHash,
      contentEmbedding,
      summaryEmbedding,
      responseHeaders: { headers },
      responseCode: response.status,
      responseUrl: response.url,
      createdByJobTaskId: jobTaskId,
    })

    await generateLoadValidations({
      ...params,
      pageId,
      snapshotId: snapshot.id,
      headers,
      fetchPageResult: pageResult,
    })()
    
    // Mark as latest
    logger.info(`Marking snapshot as latest for ${url}`)
    await db.db.scraper.snapshots.markAsLatest(snapshot.id, pageId, brand.id)
    
    logger.info(`Successfully generated snapshot for ${url}`)
  }
}
