import { and, eq, count, gte, lte, inArray } from 'drizzle-orm'
import type { DatabaseConnection, CascadeTable } from '../../db'
import { pipelineRankRagResultsTable, type InsertPipelineRankRagResult, type SelectPipelineRankRagResult } from '../../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'prompt') {
      conn.delete(pipelineRankRagResultsTable).where(inArray(pipelineRankRagResultsTable.promptId, ids))
    }
    if (tableDeleted === 'brand') {
      conn.delete(pipelineRankRagResultsTable).where(inArray(pipelineRankRagResultsTable.brandId, ids))
    }
    if (tableDeleted === 'organization') {
      conn.delete(pipelineRankRagResultsTable).where(inArray(pipelineRankRagResultsTable.organizationId, ids))
    }
  },
  async cleanForRun(date: string, promptId: string, model?: string) {
    await conn.delete(pipelineRankRagResultsTable)
      .where(and(
        eq(pipelineRankRagResultsTable.date, date),
        eq(pipelineRankRagResultsTable.promptId, promptId),
        ...(model ? [eq(pipelineRankRagResultsTable.model, model)] : []),
      ))
  },
  async createBatch(
    queries: InsertPipelineRankRagResult[]
  ): Promise<SelectPipelineRankRagResult[]> {
    if (queries.length === 0) return []
    const newQueries = await conn.insert(pipelineRankRagResultsTable).values(queries).returning()
    return newQueries
  },
  async listByDateAndPromptId(date: string, promptId: string) {
    const queries = await conn.select()
      .from(pipelineRankRagResultsTable)
      .where(and(eq(pipelineRankRagResultsTable.date, date), eq(pipelineRankRagResultsTable.promptId, promptId)))
    return queries
  },
  async getSumSamplesByDatePromptIdModel(brandId: string, startDate: string, endDate: string, promptIds?: string[]) {
    const data = await conn
      .select({
        count: count(),
        date: pipelineRankRagResultsTable.date,
        model: pipelineRankRagResultsTable.model,
        promptId: pipelineRankRagResultsTable.promptId,
      })
      .from(pipelineRankRagResultsTable)
      .where(and(
        eq(pipelineRankRagResultsTable.brandId, brandId),
        gte(pipelineRankRagResultsTable.date, startDate),
        lte(pipelineRankRagResultsTable.date, endDate),
        ...(promptIds ? [inArray(pipelineRankRagResultsTable.promptId, promptIds)] : []),
      ))
      .groupBy(pipelineRankRagResultsTable.date, pipelineRankRagResultsTable.model, pipelineRankRagResultsTable.promptId)
    return data
  },
  async getSumSamplesByPrompt(promptIds: string[], startDate: string, endDate: string) {
    const data = await conn
      .select({
        count: count(),
      })
      .from(pipelineRankRagResultsTable)
      .where(and(
        inArray(pipelineRankRagResultsTable.promptId, promptIds),
        gte(pipelineRankRagResultsTable.date, startDate),
        lte(pipelineRankRagResultsTable.date, endDate),
      ))
    if (data.length !== 1) {
      throw new Error('Failed to get sum samples')
    }
    return data[0]?.count ?? 0
  },
})
