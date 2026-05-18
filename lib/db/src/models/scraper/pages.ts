import { and, eq, inArray, notInArray, desc, gt } from 'drizzle-orm'
import type { DatabaseConnection, CascadeTable } from '../../db'
import { 
  scraperPagesTable,
  type InsertScraperPage
} from '../../schema'

export const connect = (conn: DatabaseConnection) => {
  return {
    cascade(tableDeleted: CascadeTable, ids: string[]) {
      if (tableDeleted === 'brand') {
        conn.delete(scraperPagesTable).where(inArray(scraperPagesTable.brandId, ids))
      }
    },
    async loadByIds(pageIds: string[]) {
      const rows = await conn
        .select()
        .from(scraperPagesTable)
        .where(inArray(scraperPagesTable.id, pageIds))
      
      return rows
    },
    /**
     * Find a page by URL
     */
    async loadByUrl(url: string, brandId: string) {
      const rows = await conn
        .select()
        .from(scraperPagesTable)
        .where(and(
          eq(scraperPagesTable.url, url),
          eq(scraperPagesTable.brandId, brandId)
        ))
        .limit(1)
      
      return rows[0] || null
    },

    /**
     * Create a new page
     */
    async create(page: InsertScraperPage) {
      const [newPage] = await conn
        .insert(scraperPagesTable)
        .values(page)
        .returning()
      
      return newPage
    },

    /**
     * Update a page's scrapability status
     */
    async update(pageId: string, update: Partial<InsertScraperPage>) {
      await conn
        .update(scraperPagesTable)
        .set(update)
        .where(eq(scraperPagesTable.id, pageId))
    },

    async markNonMatchingAsOld(brandId: string, matchingUrls: string[]) {
      await conn
        .update(scraperPagesTable)
        .set({ isInLatestScan: false })
        .where(and(
          eq(scraperPagesTable.brandId, brandId),
          notInArray(scraperPagesTable.url, matchingUrls)
        ))
    },

    async listByBrandId(brandId: string, limit: number, cursor?: string | null) {
      const rows = await conn
        .select()
        .from(scraperPagesTable)
        .where(and(
          eq(scraperPagesTable.brandId, brandId),
          ...(cursor ? [gt(scraperPagesTable.url, cursor)] : [])
        ))
        .orderBy(desc(scraperPagesTable.url))
        .limit(limit)
      
      return rows
    },
  }
}
