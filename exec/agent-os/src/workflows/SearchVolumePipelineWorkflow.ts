import { WorkflowEntrypoint, WorkflowEvent, WorkflowStep } from "cloudflare:workers"
import type { Env } from "~/context/env"
import { loadDependencies } from '~/context/dependencies'
import { formatDate } from '@chatrank/util'
import type { SelectInfraJobTask } from "@chatrank/db"
import { runTasks } from './util/runTasks'
import { makeSliceJobs } from './util/makeSliceJob'
import { generateKeywordsTask } from './search-volume/generate-keywords/task'
import { getRoughEstimatesTask } from './search-volume/trends-measure/rough/task'
import { getFinalEstimatesTask } from './search-volume/trends-measure/final/task'
import { getBrandRelativeVolumeTask } from './search-volume/volume/brand-relative-volume/task'

import PinoLogger from 'pino'
import z from 'zod'

export const SearchVolumePipelineWorkflowParams = z.object({
  brandId: z.string(),
  jobRunId: z.string(),
  jobTaskId: z.string().optional(),
  date: z.string(),
  force: z.boolean(),
})
export type SearchVolumePipelineWorkflowParams = z.infer<typeof SearchVolumePipelineWorkflowParams>

const JobRunRequest = z.object({
  ids: z.array(z.string()),
  force: z.boolean().optional(),
})

const JobConfig = {
  Jitter: [0, 0],
  RoughTrendsSlices: 10,
  FinalTrendsSlices: 10,
} as const

const uniq = <T>(data: T[]): T[] => {
  return [...(new Set(data)).values()]
}

export class SearchVolumePipelineWorkflow extends WorkflowEntrypoint<Env, SearchVolumePipelineWorkflowParams> {
  static async handleJobRunRequest(env: Env, requestRaw: any) {
    const request = JobRunRequest.parse(requestRaw)
    const { db } = loadDependencies(env, 'noCache')
    const date = formatDate(Date.now())

    const orgIds = request.ids.filter(id => id.startsWith('org_'))
    const brandIdsRaw = request.ids.filter(id => id.startsWith('brnd_'))

    const brandIds = uniq([
      ...(await db.db.brands.listAllIdsByOrganizations(orgIds)),
      ...brandIdsRaw,
    ])

    const jobRun = await db.db.infra.jobRuns.create({
      name: `Generate Search Volume for ${date}`,
      jobType: 'search-volume',
      triggeredBy: 'request',
      metadata: {
        brandIds,
        date,
      },
    })

    for (const brandId of brandIds) {
      await env.SEARCH_VOLUME_PIPELINE.create({
        params: { brandId, jobRunId: jobRun.id, date, force: !!request.force },
      }) 
    }
  }

  static async handleRetryRequest(env: Env, tasks: SelectInfraJobTask[]) {
    const { db } = loadDependencies(env, 'noCache')
    for (const jobTask of tasks) {
      const params = SearchVolumePipelineWorkflowParams.safeParse(jobTask.metadata.payload)
      if (!params.success) {
        console.error('Failed to parse payload for retry', params.error)
        await db.db.infra.jobTasks.update(jobTask.id, {
          status: 'failed',
          statusMessage: `Failed to parse payload for retry: ${params.error.message}`,
        })
        continue
      }
      await db.db.infra.jobTasks.update(jobTask.id, {
        status: 'pending',
        progress: 0,
        started: Date.now(),
      })
      await env.SEARCH_VOLUME_PIPELINE.create({
        params: { ...params.data, jobTaskId: jobTask.id },
      })
    }
  }

  async run(event: WorkflowEvent<SearchVolumePipelineWorkflowParams>, step: WorkflowStep) {
    const { brandId, jobRunId, jobTaskId, date, force } = event.payload
    const dependencies = loadDependencies(this.env, 'noCache')
    const { db } = dependencies
    const instanceIdRaw = ('instanceId' in event ? event.instanceId : undefined)
    const instanceId = typeof instanceIdRaw === 'string' ? instanceIdRaw : undefined

    let jobTask: SelectInfraJobTask
    const jobCreatePayload = {
      jobRunId: jobRunId,
      name: `Prompt simulations ${date} / ${brandId}`,
      status: 'running',
      workflowInstanceId: instanceId,
      workflowName: 'search-volume-pipeline',
      progress: 0,
      metadata: {
        payload: event.payload,
      },
    }
    if (jobTaskId) {
      jobTask = await db.db.infra.jobTasks.loadById(jobTaskId)
      await db.db.infra.jobTasks.update(jobTaskId, jobCreatePayload)
    } else {
      jobTask = await db.db.infra.jobTasks.create(jobCreatePayload)
    }

    const brand = await db.db.brands.loadById(brandId)

    const logger = PinoLogger().child({ jobTaskId, instanceId, brandId, date, jobType: 'search-volume' })

    logger.info(`Running search volume pipeline for brand ${brand.name} (${brandId})`, {
      brandId,
    })

    const commonParams = {
      brand,
      date,
      logger,
      db,
      dependencies,
      force,
    }

    await runTasks(
      step,
      JobConfig.Jitter,
      logger,
      async (name, step, progress, total) => {
        await db.db.infra.jobTasks.update(jobTask.id, {
          progress,
          statusMessage: `Running ${name} (${step + 1}/${total})`,
        })
      },
    [
      ['Generate Keywords', generateKeywordsTask(commonParams)],
      ...makeSliceJobs(JobConfig.RoughTrendsSlices, (base, value) => [
        `Generate Rough Trends (${value + 1} / ${base})`,
        getRoughEstimatesTask({ ...commonParams, slice: { base, value } })
      ]),
      ...makeSliceJobs(JobConfig.FinalTrendsSlices, (base, value) => [
        `Get final estimates (${value + 1} / ${base})`,
        getFinalEstimatesTask({ ...commonParams, slice: { base, value } })
      ]),
      ['Get brand relative volume', getBrandRelativeVolumeTask(commonParams)],
    ])

    // multi-phase
    // 1. generate keywords
    // 2. randomize into singleton array
    // 3. sort and compare
    // 4. compare to anchor keywords
  }
}