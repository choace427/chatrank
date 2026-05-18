import { and, eq, inArray } from 'drizzle-orm'
import type { DatabaseConnection, CascadeTable } from '../../db'
import { pipelineRankWebResultsTable, type InsertPipelineRankWebResult, type SelectPipelineRankWebResult } from '../../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'prompt') {
      conn.delete(pipelineRankWebResultsTable).where(inArray(pipelineRankWebResultsTable.promptId, ids))
    }
    if (tableDeleted === 'brand') {
      conn.delete(pipelineRankWebResultsTable).where(inArray(pipelineRankWebResultsTable.brandId, ids))
    }
    if (tableDeleted === 'organization') {
      conn.delete(pipelineRankWebResultsTable).where(inArray(pipelineRankWebResultsTable.organizationId, ids))
    }
  },
  async createBatch(
    results: InsertPipelineRankWebResult[]
  ): Promise<SelectPipelineRankWebResult[]> {
    if (results.length === 0) return []
    const newResults = await conn.insert(pipelineRankWebResultsTable).values(results).returning()
    return newResults
  },
  async cleanForRun(date: string, promptId: string) {
    await conn.delete(pipelineRankWebResultsTable)
      .where(and(
        eq(pipelineRankWebResultsTable.date, date),
        eq(pipelineRankWebResultsTable.promptId, promptId)
      ))
  },
  // TODO - this should probably move to a new pipeline table to avoid updates,
  // so this can be properly append only
  async updateSnippet(
    id: string,
    snippet: string,
    finalUrl: string
  ): Promise<void> {
    await conn
      .update(pipelineRankWebResultsTable)
      .set({ snippet, url: finalUrl })
      .where(eq(pipelineRankWebResultsTable.id, id))
  },
  async listByDateAndWebQuery(date: string, searchEngine: string, webQueryIds: string[]) {
    const results = await conn.select()
      .from(pipelineRankWebResultsTable)
      .where(and(
        eq(pipelineRankWebResultsTable.date, date),
        eq(pipelineRankWebResultsTable.searchEngine, searchEngine),
        inArray(pipelineRankWebResultsTable.webQueryId, webQueryIds)
      ))
    return results
  },
  async listByDateAndPromptId(date: string, promptId: string) {
    const results = await conn.select()
      .from(pipelineRankWebResultsTable)
      .where(and(
        eq(pipelineRankWebResultsTable.date, date),
        eq(pipelineRankWebResultsTable.promptId, promptId)
      ))
    return results
  }
})
