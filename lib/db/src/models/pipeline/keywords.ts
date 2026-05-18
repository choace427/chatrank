import { eq, inArray } from 'drizzle-orm'
import type { DatabaseConnection, CascadeTable } from '../../db'
import { 
  pipelineKeywordsTable, 
  type InsertPipelineKeywords, 
  type SelectPipelineKeywords 
} from '../../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'brand') {
      conn.delete(pipelineKeywordsTable).where(inArray(pipelineKeywordsTable.brandId, ids))
    }
    if (tableDeleted === 'organization') {
      conn.delete(pipelineKeywordsTable).where(inArray(pipelineKeywordsTable.organizationId, ids))
    }
  },
  async createBatch(
    keywords: InsertPipelineKeywords[]
  ): Promise<SelectPipelineKeywords[]> {
    if (keywords.length === 0) return []
    const newKeywords = await conn.insert(pipelineKeywordsTable).values(keywords).returning()
    return newKeywords
  },
  
  async getByBrandId(brandId: string): Promise<SelectPipelineKeywords | null> {
    const results = await conn.select()
      .from(pipelineKeywordsTable)
      .where(eq(pipelineKeywordsTable.brandId, brandId))
    return results[0] ?? null
  },

  async create(
    keyword: InsertPipelineKeywords
  ): Promise<SelectPipelineKeywords> {
    const newKeyword = await conn.insert(pipelineKeywordsTable).values(keyword).returning()
    return newKeyword[0]
  },
  
  async updateKeywords(
    id: string,
    keywords: Array<{ id: string, keyword: string, promptId: string, weight: number }>
  ): Promise<void> {
    await conn
      .update(pipelineKeywordsTable)
      .set({ keywords })
      .where(eq(pipelineKeywordsTable.id, id))
  },
  
  async deleteByBrandId(brandId: string): Promise<void> {
    await conn.delete(pipelineKeywordsTable)
      .where(eq(pipelineKeywordsTable.brandId, brandId))
  }
})
