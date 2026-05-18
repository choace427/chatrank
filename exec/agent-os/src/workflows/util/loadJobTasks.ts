import { loadDependencies } from '~/context/dependencies'
import type { Env } from "~/context/env"
import { z } from 'zod'

const JobTaskRetryRequest = z.object({
  jobTaskIds: z.array(z.string()),
})

export const loadJobTasks = async (env: Env, payload: any) => {
  const { db } = loadDependencies(env, 'noCache')
  const { jobTaskIds } = JobTaskRetryRequest.parse(payload)
  return db.db.infra.jobTasks.loadByIds(jobTaskIds)
}