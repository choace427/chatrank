import type { DatabaseConnection, CascadeTable } from '../../db'
import { eq, and, inArray } from 'drizzle-orm';
import { rollupDailyPromptsTable, type InsertRollupDailyPrompts } from '../../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'brand') {
      conn.delete(rollupDailyPromptsTable).where(inArray(rollupDailyPromptsTable.brandId, ids))
    }
    if (tableDeleted === 'prompt') {
      conn.delete(rollupDailyPromptsTable).where(inArray(rollupDailyPromptsTable.promptId, ids))
    }
    if (tableDeleted === 'organization') {
      conn.delete(rollupDailyPromptsTable).where(inArray(rollupDailyPromptsTable.organizationId, ids))
    }
  },
  async create(rankResult: InsertRollupDailyPrompts) {
    const [newRankResult] = await conn.insert(rollupDailyPromptsTable).values(rankResult).returning()
    return newRankResult
  },
  async createBatch(queries: InsertRollupDailyPrompts[]) {
    if (queries.length === 0) return []
    const newQueries = await conn.insert(rollupDailyPromptsTable).values(queries).returning()
    return newQueries
  },
  async clearForRun(date: string, promptId: string) {
    await conn.delete(rollupDailyPromptsTable).where(and(
      eq(rollupDailyPromptsTable.date, date),
      eq(rollupDailyPromptsTable.promptId, promptId),
    ))
  },
})
