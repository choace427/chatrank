import { and, eq, desc, sql, inArray, getTableColumns } from 'drizzle-orm'
import type { DatabaseConnection, CascadeTable } from '../../db'
import { 
  scraperPageSnapshotsTable,
  scraperPagesTable,
  SelectScraperPageSnapshot,
  type InsertScraperPageSnapshot
} from '../../schema'
import { cosineDistance } from 'drizzle-orm'

export const connect = (conn: DatabaseConnection) => {
  return {
    cascade(tableDeleted: CascadeTable, ids: string[]) {
      if (tableDeleted === 'brand') {
        conn.delete(scraperPageSnapshotsTable).where(inArray(scraperPageSnapshotsTable.brandId, ids))
      }
    },
    /**
     * Create a new snapshot
     */
    async create(snapshot: InsertScraperPageSnapshot) {
      const [newSnapshot] = await conn
        .insert(scraperPageSnapshotsTable)
        .values(snapshot)
        .returning()
      
      return newSnapshot
    },

    async getLatestForBrand(brandId: string): Promise<SelectScraperPageSnapshot[]> {
      const rows: SelectScraperPageSnapshot[] = await conn
        .select({
          ...getTableColumns(scraperPageSnapshotsTable),
        })
        .from(scraperPageSnapshotsTable)
        .innerJoin(scraperPagesTable, eq(scraperPageSnapshotsTable.pageId, scraperPagesTable.id))
        .where(and(
          eq(scraperPageSnapshotsTable.brandId, brandId),
          eq(scraperPageSnapshotsTable.isLatest, true),
          eq(scraperPagesTable.isInLatestScan, true),
          eq(scraperPagesTable.isScrapable, true)
        ))
      
      return rows
    },

    /**
     * Get the latest snapshot for a page
     */
    async getLatestForPage(pageId: string, brandId: string) {
      const rows = await conn
        .select()
        .from(scraperPageSnapshotsTable)
        .where(and(
          eq(scraperPageSnapshotsTable.pageId, pageId),
          eq(scraperPageSnapshotsTable.brandId, brandId),
          eq(scraperPageSnapshotsTable.isLatest, true)
        ))
        .limit(1)
      
      return rows[0] || null
    },

    /**
     * Mark a snapshot as the latest for a page and unmark previous latest
     */
    async markAsLatest(snapshotId: string, pageId: string, brandId: string) {
      // First, unmark all existing latest snapshots for this page
      await conn
        .update(scraperPageSnapshotsTable)
        .set({ isLatest: false })
        .where(and(
          eq(scraperPageSnapshotsTable.pageId, pageId),
          eq(scraperPageSnapshotsTable.brandId, brandId),
          eq(scraperPageSnapshotsTable.isLatest, true)
        ))
      
      // Then mark the new snapshot as latest
      await conn
        .update(scraperPageSnapshotsTable)
        .set({ isLatest: true })
        .where(eq(scraperPageSnapshotsTable.id, snapshotId))
    },

    /**
     * Find similar content by vector embedding
     */
    async findSimilarContent(embedding: number[], brandId: string, limit = 5) {
      // Set the search parameters for HNSW index
      await conn.execute(sql`SET hnsw.ef_search = 100`)
      
      const similarity = sql<number>`1 - (${cosineDistance(scraperPageSnapshotsTable.contentEmbedding, embedding)})`
      
      const results = await conn
        .select({
          id: scraperPageSnapshotsTable.id,
          pageId: scraperPageSnapshotsTable.pageId,
          summary: scraperPageSnapshotsTable.summary,
          similarity
        })
        .from(scraperPageSnapshotsTable)
        .where(and(
          eq(scraperPageSnapshotsTable.brandId, brandId),
          eq(scraperPageSnapshotsTable.isLatest, true)
        ))
        .orderBy(desc(similarity))
        .limit(limit)
      
      return results
    }
  }
}
