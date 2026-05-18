import { and, eq, desc, sql, inArray } from 'drizzle-orm'
import type { DatabaseConnection, CascadeTable } from '../../db'
import { 
  scraperPageFactsTable,
  type InsertScraperPageFact
} from '../../schema'
import { cosineDistance } from 'drizzle-orm'

export const connect = (conn: DatabaseConnection) => {
  return {
    cascade(tableDeleted: CascadeTable, ids: string[]) {
      if (tableDeleted === 'brand') {
        conn.delete(scraperPageFactsTable).where(inArray(scraperPageFactsTable.brandId, ids))
      }
    },
    /**
     * Create facts in batch
     */
    async createBatch(facts: InsertScraperPageFact[]) {
      if (facts.length === 0) return []
      
      const newFacts = await conn
        .insert(scraperPageFactsTable)
        .values(facts)
        .returning()
      
      return newFacts
    },

    /**
     * Get all facts for a snapshot
     */
    async getForSnapshot(snapshotId: string, brandId: string) {
      return conn
        .select()
        .from(scraperPageFactsTable)
        .where(and(
          eq(scraperPageFactsTable.snapshotId, snapshotId),
          eq(scraperPageFactsTable.brandId, brandId)
        ))
    },

    /**
     * Find facts by vector similarity to a query
     */
    async findSimilarFacts(queryEmbedding: number[], brandId: string, limit = 5) {
      // Set the search parameters for HNSW index
      await conn.execute(sql`SET hnsw.ef_search = 100`)
      
      // Calculate similarity as the maximum of question and snippet similarity
      const questionSimilarity = sql<number>`LEAST(1.0, 1 - (${cosineDistance(scraperPageFactsTable.questionEmbedding, queryEmbedding)}))`
      const snippetSimilarity = sql<number>`LEAST(1.0, 1 - (${cosineDistance(scraperPageFactsTable.snippetEmbedding, queryEmbedding)}))`
      const similarity = sql<number>`GREATEST(${questionSimilarity}, ${snippetSimilarity})`
      
      const results = await conn
        .select({
          id: scraperPageFactsTable.id,
          pageId: scraperPageFactsTable.pageId,
          snapshotId: scraperPageFactsTable.snapshotId,
          question: scraperPageFactsTable.question,
          fact: scraperPageFactsTable.fact,
          snippet: scraperPageFactsTable.snippet,
          similarity
        })
        .from(scraperPageFactsTable)
        .where(and(
          eq(scraperPageFactsTable.brandId, brandId),
          eq(scraperPageFactsTable.isLatest, true)
        ))
        .orderBy(desc(similarity))
        .limit(limit)
      
      return results
    }
  }
}
