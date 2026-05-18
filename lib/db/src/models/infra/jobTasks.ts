import { eq, count, and, max, min, inArray, desc, sql, lt } from 'drizzle-orm'
import { DatabaseConnection } from '../../db'
import { LazyArrayMap } from '@chatrank/util'
import { infraJobTasksTable, infraJobRunsTable, type InsertInfraJobTask, type SelectInfraJobTask } from '../../schema'

type JobRunData = {
  id: string
  counts: Record<string, number>
  progress: number
  name: string
  triggeredBy: string
  metadata: Record<string, any>
  jobType: string
  lastUpdated: number
  started: number
}

export const connect = (conn: DatabaseConnection) => ({
  cascade() {
    // do not delete infra tasks
  },
  async create(
    jobTask: InsertInfraJobTask
  ): Promise<SelectInfraJobTask> {
    const newJobTask = await conn.insert(infraJobTasksTable).values([jobTask]).returning()
    return newJobTask[0]
  },
  async createMany(
    jobTasks: InsertInfraJobTask[]
  ): Promise<SelectInfraJobTask[]> {
    const newJobTasks = await conn.insert(infraJobTasksTable).values(jobTasks).returning()
    return newJobTasks
  },
  async loadById(id: string): Promise<SelectInfraJobTask> {
    const jobTask = await conn.select().from(infraJobTasksTable).where(eq(infraJobTasksTable.id, id))
    return jobTask[0]
  },
  async update(
    id: string,
    jobTask: Partial<InsertInfraJobTask>
  ): Promise<SelectInfraJobTask> {
    const updatedJobTask = await conn.update(infraJobTasksTable).set(jobTask).where(eq(infraJobTasksTable.id, id)).returning()
    return updatedJobTask[0]
  },
  async loadByIds(ids: string[]): Promise<SelectInfraJobTask[]> {
    return await conn.select().from(infraJobTasksTable).where(inArray(infraJobTasksTable.id, ids))
  },
  async listAllByStatuses(statuses: string[]): Promise<SelectInfraJobTask[]> {
    return await conn.select().from(infraJobTasksTable).where(inArray(infraJobTasksTable.status, statuses))
  },
  async listStaleJobs(limit: number): Promise<SelectInfraJobTask[]> {
    return await conn.select().from(infraJobTasksTable).where(and(
      inArray(infraJobTasksTable.status, ['pending', 'running']),
      lt(infraJobTasksTable.updated, Date.now() - 60 * 60 * 1000)
    )).limit(limit)
  },
  async listAllStatuses(): Promise<string[]> {
    const data = await conn.selectDistinct({
      status: infraJobTasksTable.status,
    }).from(infraJobTasksTable)

    return data.map(r => r.status)
  },
  async countByStatuses(jobRunId?: string,): Promise<{ count: number, status: string }[]> {
    const data = await conn.select({
      count: count(),
      status: infraJobTasksTable.status,
    })
      .from(infraJobTasksTable)
      .where(and(
        ...(jobRunId ? [eq(infraJobTasksTable.jobRunId, jobRunId)] : []),
      ))
      .groupBy(c => [c.status])
    return data
  },
  async existsByJobAndBrandIdMeta(workflowName: string, brandId: string): Promise<boolean> {
    const jobRuns = await conn.select({
      id: infraJobTasksTable.id
    })
      .from(infraJobTasksTable)
      .where(and(
        eq(infraJobTasksTable.workflowName, workflowName),
        eq(infraJobTasksTable.brandId, brandId)
      )).limit(1)
    return jobRuns.length > 0
  },
  async listJobRunsByJobAndBrandIdMeta(workflowName: string, brandId: string): Promise<JobRunData[]> {
    const jobsByRunIdByStatus = await conn.select({
      id: infraJobTasksTable.jobRunId,
      status: infraJobTasksTable.status,
      count: count(),
      progress: sql`avg(case when ${infraJobTasksTable.status} = 'pending' then 0 when ${infraJobTasksTable.status} = 'running' then ${infraJobTasksTable.progress}::float else 1 end)`,
      lastUpdated: max(infraJobTasksTable.updated),
      started: min(infraJobTasksTable.created),
    })
      .from(infraJobTasksTable)
      .where(and(
        eq(infraJobTasksTable.workflowName, workflowName),
        eq(infraJobTasksTable.brandId, brandId),
      ))
      .groupBy(c => [c.id, c.status])
      .orderBy(c => [desc(c.lastUpdated)])

    const jobRunIds = [...new Set(jobsByRunIdByStatus.map(j => j.id))]
    const jobsByRunId = new LazyArrayMap<string, typeof jobsByRunIdByStatus[0]>()
    for (const job of jobsByRunIdByStatus) {
      jobsByRunId.push(job.id, job)
    }

    const jobRuns = await conn.select({
      id: infraJobRunsTable.id,
      name: infraJobRunsTable.name,
      jobType: infraJobRunsTable.jobType,
      triggeredBy: infraJobRunsTable.triggeredBy,
      metadata: infraJobRunsTable.metadata,
      created: infraJobRunsTable.created,
    })
      .from(infraJobRunsTable)
      .where(inArray(infraJobRunsTable.id, jobRunIds))

    return jobRuns.map(jobRun => {
      const jobs = jobsByRunId.get(jobRun.id)
      const totalCount = jobs.reduce((acc, job) => acc + job.count, 0)
      const totalProgress = jobs.reduce((acc, job) => acc + (Number(job.progress) * job.count), 0) / totalCount
      const lastUpdated = jobs.reduce((acc, job) => Math.min(acc, job.lastUpdated ?? Infinity), jobs[0].lastUpdated ?? Infinity)
      const counts = jobs.reduce<Record<string, number>>((acc, job) => {
        acc[job.status] = (acc[job.status] || 0) + job.count
        return acc
      }, {})
      
      return {
        id: jobRun.id,
        counts,
        progress: totalProgress,
        name: jobRun.name,
        triggeredBy: jobRun.triggeredBy,
        metadata: jobRun.metadata,
        jobType: jobRun.jobType,
        lastUpdated: lastUpdated === Infinity ? jobRun.created : lastUpdated,
        started: jobRun.created,
      }
    })
  },
  async listJobRunsByStatus(statuses: string[]): Promise<JobRunData[]> {
    const runIdsWithStatus = await conn.select({
      id: infraJobTasksTable.jobRunId,
    })
      .from(infraJobTasksTable)
      .where(inArray(infraJobTasksTable.status, statuses))
      .groupBy(c => [c.id])

    const jobs = await conn.select({
      status: infraJobTasksTable.status,
      id: infraJobTasksTable.jobRunId,
      count: count(),
      progress: sql`avg(case when ${infraJobTasksTable.status} = 'pending' then 0 when ${infraJobTasksTable.status} = 'running' then ${infraJobTasksTable.progress}::float else 1 end)`,
      lastUpdated: max(infraJobTasksTable.updated),
      started: min(infraJobTasksTable.created),
    })
      .from(infraJobTasksTable)
      .where(inArray(infraJobTasksTable.jobRunId, runIdsWithStatus.map(j => j.id)))
      .groupBy(c => [c.id, c.status])
      .orderBy(c => [desc(c.lastUpdated)])


    const jobRuns = await conn.select({
      id: infraJobRunsTable.id,
      name: infraJobRunsTable.name,
      jobType: infraJobRunsTable.jobType,
      triggeredBy: infraJobRunsTable.triggeredBy,
      metadata: infraJobRunsTable.metadata,
    })
      .from(infraJobRunsTable)
      .where(inArray(infraJobRunsTable.id, jobs.map(j => j.id)))

    const jobRunsById = new Map<string, typeof jobRuns[number]>()
    for (const jobRun of jobRuns) {
      jobRunsById.set(jobRun.id, jobRun)
    }
    
    const byId = new Map<string, JobRunData>()
    for (const job of jobs) {
      const {
        status,
        ...otherData
      } = job
      const jobRun = jobRunsById.get(job.id)!
      const jobData = byId.get(job.id) ?? {
        ...otherData,
        ...jobRun,
        lastUpdated: job.lastUpdated ?? 0,
        started: job.started ?? 0,
        counts: {},
      } as JobRunData
      byId.set(job.id, jobData)

      jobData.counts[status] = job.count
    }
    
    const result = Array.from(byId.values())
    return result.sort((a, b) => b.lastUpdated - a.lastUpdated)
  },
  async listByJobRunId(
    jobRunId: string,
    limit?: number,
    offset?: number,
    statuses?: string[]
  ): Promise<SelectInfraJobTask[]> {
    let query = conn
      .select()
      .from(infraJobTasksTable)
      .where(and(
        eq(infraJobTasksTable.jobRunId, jobRunId),
        ...(statuses ? [inArray(infraJobTasksTable.status, statuses)] : [])
      ))
      .orderBy(desc(infraJobTasksTable.created))
      .limit(limit ?? 50)
      .offset(offset ?? 0)

    return await query
  },
})
