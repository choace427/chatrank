import type { ValidationRule, LoadValidatorParams } from '../interface'
import { validateGeneralDom } from './validations/generalDom'

const validators = [
  validateGeneralDom,
]

/**
 * Generates validations for a page's latest snapshot
 * 
 * @param params Parameters for generating validations
 * @returns A function that generates validations when called
 */
export function generateLoadValidations(
  params: LoadValidatorParams
): () => Promise<void> {
  return async () => {
    const { dependencies, url, brand, logger, pageId, snapshotId, fetchPageResult } = params
    const { db } = dependencies

    
    // Run validation rules on the snapshot
    logger.info(`Running load validations for ${url}`)
    const validations: ValidationRule[] = []

    for (const validator of validators) {
      const validatorValidations = await validator(params)
      validations.push(...validatorValidations)
    }
    
    // Prepare validation entries for database
    const validationEntries = validations.map(validation => ({
      brandId: brand.id,
      organizationId: brand.organizationId,
      pageId,
      snapshotId,
      isLatest: true,
      level: validation.level,
      category: validation.category,
      rule: validation.rule,
      metadata: validation.metadata || {}
    }))
    
    // Save validations to database
    if (validationEntries.length > 0) {
      logger.info(`Saving load ${validationEntries.length} validations to database for ${url}`)
      await db.db.scraper.validations.createBatch(validationEntries)
    } else {
      logger.info(`No load validations found for ${url}`)
    }
    
    logger.info(`Successfully loaded validations for ${url}`)
  }
}