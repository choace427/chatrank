import { and, eq, inArray } from 'drizzle-orm'
import type { DatabaseConnection, CascadeTable } from '../../db'
import { pipelinePromptBrandRelativeScore, type InsertPipelinePromptBrandRelativeScore, type SelectPipelinePromptBrandRelativeScore } from '../../schema'
import { sql } from 'drizzle-orm/sql'

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'brand') {
      conn.delete(pipelinePromptBrandRelativeScore).where(inArray(pipelinePromptBrandRelativeScore.brandId, ids))
    }
    if (tableDeleted === 'prompt') {
      conn.delete(pipelinePromptBrandRelativeScore).where(inArray(pipelinePromptBrandRelativeScore.promptId, ids))
    }
    if (tableDeleted === 'organization') {
      conn.delete(pipelinePromptBrandRelativeScore).where(inArray(pipelinePromptBrandRelativeScore.organizationId, ids))
    }
  },
  async createBatch(
    scores: InsertPipelinePromptBrandRelativeScore[]
  ): Promise<SelectPipelinePromptBrandRelativeScore[]> {
    if (scores.length === 0) return []
    const newScores = await conn.insert(pipelinePromptBrandRelativeScore).values(scores).returning()
    return newScores
  },
  
  async getByPromptIdAndDate(promptId: string, date: string): Promise<SelectPipelinePromptBrandRelativeScore[]> {
    const results = await conn.select()
      .from(pipelinePromptBrandRelativeScore)
      .where(and(
        eq(pipelinePromptBrandRelativeScore.promptId, promptId),
        eq(pipelinePromptBrandRelativeScore.date, date)
      ))
    return results
  },

  async getLatestByPromptIds(promptIds: string[]): Promise<SelectPipelinePromptBrandRelativeScore[]> {
    if (promptIds.length === 0) return []
    
    // First get the latest date for each promptId
    const latestDatesSubquery = conn
      .select({
        promptId: pipelinePromptBrandRelativeScore.promptId,
        maxDate: sql`MAX(${pipelinePromptBrandRelativeScore.date})`.as('maxDate')
      })
      .from(pipelinePromptBrandRelativeScore)
      .where(inArray(pipelinePromptBrandRelativeScore.promptId, promptIds))
      .groupBy(pipelinePromptBrandRelativeScore.promptId)
      .as('latest_dates')
    
    // Then join with the original table to get the full records
    const results = await conn
      .select()
      .from(pipelinePromptBrandRelativeScore)
      .innerJoin(
        latestDatesSubquery,
        and(
          eq(pipelinePromptBrandRelativeScore.promptId, latestDatesSubquery.promptId),
          eq(pipelinePromptBrandRelativeScore.date, latestDatesSubquery.maxDate)
        )
      )
      .where(inArray(pipelinePromptBrandRelativeScore.promptId, promptIds))
    
    return results.map(r => r.pipeline_promptbrandrelativescore)
  },

  async getByBrandIdAndDate(brandId: string, date: string): Promise<SelectPipelinePromptBrandRelativeScore[]> {
    const results = await conn.select()
      .from(pipelinePromptBrandRelativeScore)
      .where(and(
        eq(pipelinePromptBrandRelativeScore.brandId, brandId),
        eq(pipelinePromptBrandRelativeScore.date, date)
      ))
    return results
  },
  
  async updateScore(
    id: string,
    score: number
  ): Promise<void> {
    await conn
      .update(pipelinePromptBrandRelativeScore)
      .set({ score })
      .where(eq(pipelinePromptBrandRelativeScore.id, id))
  },
  
  async cleanForBrandAndDate(brandId: string, date: string): Promise<void> {
    await conn.delete(pipelinePromptBrandRelativeScore)
      .where(and(
        eq(pipelinePromptBrandRelativeScore.brandId, brandId),
        eq(pipelinePromptBrandRelativeScore.date, date)
      ))
  }
})
