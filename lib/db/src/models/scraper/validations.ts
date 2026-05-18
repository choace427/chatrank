import { and, eq, inArray } from 'drizzle-orm'
import type { DatabaseConnection, CascadeTable } from '../../db'
import { 
  scraperPageValidationsTable,
  type InsertScraperPageValidation
} from '../../schema'

export const connect = (conn: DatabaseConnection) => {
  return {
    cascade(tableDeleted: CascadeTable, ids: string[]) {
      if (tableDeleted === 'brand') {
        conn.delete(scraperPageValidationsTable).where(inArray(scraperPageValidationsTable.brandId, ids))
      }
    },
    /**
     * Create validations in batch
     */
    async createBatch(validations: InsertScraperPageValidation[]) {
      if (validations.length === 0) return []
      
      const newValidations = await conn
        .insert(scraperPageValidationsTable)
        .values(validations)
        .returning()
      
      return newValidations
    },

    /**
     * Get all validations for a snapshot
     */
    async getForSnapshot(snapshotId: string, brandId: string) {
      return conn
        .select()
        .from(scraperPageValidationsTable)
        .where(and(
          eq(scraperPageValidationsTable.snapshotId, snapshotId),
          eq(scraperPageValidationsTable.brandId, brandId)
        ))
    },

    /**
     * Get validations by level and category
     */
    async getByLevelAndCategory(brandId: string, level: number, category: string) {
      return conn
        .select()
        .from(scraperPageValidationsTable)
        .where(and(
          eq(scraperPageValidationsTable.brandId, brandId),
          eq(scraperPageValidationsTable.isLatest, true),
          eq(scraperPageValidationsTable.level, level),
          eq(scraperPageValidationsTable.category, category)
        ))
    },

    /**
     * Get validations by page id
     */
    async getByPageId(pageId: string, brandId: string) {
      return conn
        .select()
        .from(scraperPageValidationsTable)
        .where(and(
          eq(scraperPageValidationsTable.pageId, pageId),
          eq(scraperPageValidationsTable.brandId, brandId)
        ))
    }
  }
}
