import { and, inArray, eq } from 'drizzle-orm'
import type { DatabaseConnection, CascadeTable } from '../../db'
import { pipelineRankWebQueriesTable, type InsertPipelineRankWebQuery, type SelectPipelineRankWebQuery } from '../../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'brand') {
      conn.delete(pipelineRankWebQueriesTable).where(inArray(pipelineRankWebQueriesTable.brandId, ids))
    }
    if (tableDeleted === 'organization') {
      conn.delete(pipelineRankWebQueriesTable).where(inArray(pipelineRankWebQueriesTable.organizationId, ids))
    }
    if (tableDeleted === 'prompt') {
      conn.delete(pipelineRankWebQueriesTable).where(inArray(pipelineRankWebQueriesTable.promptId, ids))
    }
  },
  async createBatch(
    queries: InsertPipelineRankWebQuery[]
  ): Promise<SelectPipelineRankWebQuery[]> {
    if (queries.length === 0) return []
    const newQueries = await conn.insert(pipelineRankWebQueriesTable).values(queries).returning()
    return newQueries
  },
  async listByDateAndPromptId(date: string, promptId: string) {
    const queries = await conn.select()
      .from(pipelineRankWebQueriesTable)
      .where(and(eq(pipelineRankWebQueriesTable.date, date), eq(pipelineRankWebQueriesTable.promptId, promptId)))
    return queries
  },
  async cleanForRun(date: string, promptId: string) {
    await conn.delete(pipelineRankWebQueriesTable).where(and(eq(pipelineRankWebQueriesTable.date, date), eq(pipelineRankWebQueriesTable.promptId, promptId)))
  },
})
