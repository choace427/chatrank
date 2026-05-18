import { SelectBrand } from "@chatrank/db"
import type { Dependencies } from "~/context/dependencies"
import { Logger } from 'pino'

type ValidationLevel = 1 | 2 | 3 | 4 // 1 = info, 2 = warning, 3 = error, 4 = critical
type ValidationCategory = 'content' | 'structure' | 'metadata' | 'accessibility'

type ValidationRule = {
  level: ValidationLevel
  category: ValidationCategory
  rule: string
  metadata?: Record<string, any>
}

type GenerateValidationsTaskParams = {
  dependencies: Dependencies
  url: string
  isBotScrapable: boolean
  brand: SelectBrand
  logger: Logger
  jobTaskId: string
}

/**
 * Generates validations for a page's latest snapshot
 * 
 * @param params Parameters for generating validations
 * @returns A function that generates validations when called
 */
export function generateValidations(
  params: GenerateValidationsTaskParams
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
    
    // Run validation rules on the snapshot
    logger.info(`Running validations for ${url}`)
    const validations: ValidationRule[] = []
    
    // Content validations
    if (snapshot.markdown.length < 100) {
      validations.push({
        level: 3, // error
        category: 'content',
        rule: 'minimal_content',
        metadata: { contentLength: snapshot.markdown.length }
      })
    }
  
    // Check for HTTP response code issues
    if (snapshot.responseCode >= 400) {
      validations.push({
        level: 4, // critical
        category: 'metadata',
        rule: 'http_error',
        metadata: { responseCode: snapshot.responseCode }
      })
    } else if (snapshot.responseCode >= 300) {
      validations.push({
        level: 2, // warning
        category: 'metadata',
        rule: 'http_redirect',
        metadata: { responseCode: snapshot.responseCode }
      })
    }
    
    // Check if URL changed during fetch (redirect)
    if (snapshot.responseUrl !== url) {
      validations.push({
        level: 2, // warning
        category: 'metadata',
        rule: 'url_changed',
        metadata: { 
          originalUrl: url,
          finalUrl: snapshot.responseUrl
        }
      })
    }
    
    // Prepare validation entries for database
    const validationEntries = validations.map(validation => ({
      brandId: brand.id,
      organizationId: brand.organizationId,
      pageId: page.id,
      snapshotId: snapshot.id,
      isLatest: true,
      level: validation.level,
      category: validation.category,
      rule: validation.rule,
      metadata: validation.metadata || {}
    }))
    
    // Save validations to database
    if (validationEntries.length > 0) {
      logger.info(`Saving ${validationEntries.length} validations to database for ${url}`)
      await db.db.scraper.validations.createBatch(validationEntries)
    } else {
      logger.info(`No validations found for ${url}`)
    }
    
    logger.info(`Successfully generated validations for ${url}`)
  }
}