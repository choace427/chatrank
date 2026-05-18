import { and, eq, asc, inArray } from 'drizzle-orm'
import type { DatabaseConnection, CascadeTable } from '../../db'
import { pipelineKeywordRoughPassCohorts, type InsertPipelineKeywordRoughPassCohorts, type SelectPipelineKeywordRoughPassCohorts } from '../../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'brand') {
      conn.delete(pipelineKeywordRoughPassCohorts).where(inArray(pipelineKeywordRoughPassCohorts.brandId, ids))
    }
    if (tableDeleted === 'organization') {
      conn.delete(pipelineKeywordRoughPassCohorts).where(inArray(pipelineKeywordRoughPassCohorts.organizationId, ids))
    }
  },
  async createBatch(
    cohorts: InsertPipelineKeywordRoughPassCohorts[]
  ): Promise<SelectPipelineKeywordRoughPassCohorts[]> {
    if (cohorts.length === 0) return []
    const newCohorts = await conn.insert(pipelineKeywordRoughPassCohorts).values(cohorts).returning()
    return newCohorts
  },
  
  async getByBrandIdAndDate(brandId: string, date: string): Promise<SelectPipelineKeywordRoughPassCohorts[]> {
    const results = await conn.select()
      .from(pipelineKeywordRoughPassCohorts)
      .where(and(
        eq(pipelineKeywordRoughPassCohorts.brandId, brandId),
        eq(pipelineKeywordRoughPassCohorts.date, date)
      ))
      .orderBy(asc(pipelineKeywordRoughPassCohorts.roughPassIndex))
    return results
  },
  
  async updateKeywords(
    id: string,
    keywords: Array<{ keyword: string, cohortScore: number }>
  ): Promise<void> {
    await conn
      .update(pipelineKeywordRoughPassCohorts)
      .set({ keywords })
      .where(eq(pipelineKeywordRoughPassCohorts.id, id))
  },
  
  async cleanForBrandAndDate(brandId: string, date: string): Promise<void> {
    await conn.delete(pipelineKeywordRoughPassCohorts)
      .where(and(
        eq(pipelineKeywordRoughPassCohorts.brandId, brandId),
        eq(pipelineKeywordRoughPassCohorts.date, date)
      ))
  }
})
