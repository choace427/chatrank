import { eq, inArray } from 'drizzle-orm'
import type { DatabaseConnection } from '../../db'
import { infraJobRunsTable, type InsertInfraJobRun, type SelectInfraJobRun } from '../../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade() {
    // do not delete infra runs
  },
  async create(
    jobRun: InsertInfraJobRun
  ): Promise<SelectInfraJobRun> {
    const newJobRun = await conn.insert(infraJobRunsTable).values([jobRun]).returning()
    return newJobRun[0]
  },
  async loadById(id: string): Promise<SelectInfraJobRun> {
    const jobRun = await conn.select().from(infraJobRunsTable).where(eq(infraJobRunsTable.id, id))
    return jobRun[0]
  },
  async loadByIds(ids: string[]): Promise<SelectInfraJobRun[]> {
    const jobRuns = await conn.select().from(infraJobRunsTable).where(inArray(infraJobRunsTable.id, ids))
    return jobRuns
  }
})
