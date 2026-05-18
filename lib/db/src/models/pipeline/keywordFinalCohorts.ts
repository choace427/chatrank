import { and, eq, asc, inArray } from 'drizzle-orm'
import type { DatabaseConnection, CascadeTable } from '../../db'
import { pipelineKeywordFinalCohorts, type InsertPipelineKeywordFinalCohorts, type SelectPipelineKeywordFinalCohorts } from '../../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'brand') {
      conn.delete(pipelineKeywordFinalCohorts).where(inArray(pipelineKeywordFinalCohorts.brandId, ids))
    }
    if (tableDeleted === 'organization') {
      conn.delete(pipelineKeywordFinalCohorts).where(inArray(pipelineKeywordFinalCohorts.organizationId, ids))
    }
  },
  async createBatch(
    cohorts: InsertPipelineKeywordFinalCohorts[]
  ): Promise<SelectPipelineKeywordFinalCohorts[]> {
    if (cohorts.length === 0) return []
    const newCohorts = await conn.insert(pipelineKeywordFinalCohorts).values(cohorts).returning()
    return newCohorts
  },
  
  async getByBrandIdAndDate(brandId: string, date: string): Promise<SelectPipelineKeywordFinalCohorts[]> {
    const results = await conn.select()
      .from(pipelineKeywordFinalCohorts)
      .where(and(
        eq(pipelineKeywordFinalCohorts.brandId, brandId),
        eq(pipelineKeywordFinalCohorts.date, date)
      ))
      .orderBy(asc(pipelineKeywordFinalCohorts.finalIndex))
    return results
  },
  
  async updateKeywords(
    id: string,
    keywords: Array<{ keyword: string, cohortScore: number }>
  ): Promise<void> {
    await conn
      .update(pipelineKeywordFinalCohorts)
      .set({ keywords })
      .where(eq(pipelineKeywordFinalCohorts.id, id))
  },
  
  async cleanForBrandAndDate(brandId: string, date: string): Promise<void> {
    await conn.delete(pipelineKeywordFinalCohorts)
      .where(and(
        eq(pipelineKeywordFinalCohorts.brandId, brandId),
        eq(pipelineKeywordFinalCohorts.date, date)
      ))
  }
})
