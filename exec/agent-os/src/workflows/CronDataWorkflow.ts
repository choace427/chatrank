import { WorkflowEntrypoint, WorkflowEvent, WorkflowStep } from "cloudflare:workers"
import type { Env } from "~/context/env"
import { loadDependencies, type Dependencies } from '~/context/dependencies'
import { runTasks, type Task } from './util/runTasks'
import PinoLogger, { Logger } from 'pino'
import z from 'zod'
import { monthFloor, weekFloor } from '@chatrank/util'

import { generateQueriesTask } from './cron/websearch/generate_queries/task'
import { generateQueryResponsesTask } from './cron/websearch/generate_results/task'
import { generateRagRankingsTask } from './cron/rag/rank/task'
import { generateDailyRankingsTask } from './cron/summarization/daily_rank/task'
import { generatePromptTask } from './cron/summarization/prompt/task'
import { generateCitationsTask, cleanupCitationsTask } from './cron/rag/citations/task'
import { generateAddCitationAuthorityTask } from './cron/rag/add-citation-authority/task'
import { scrapeResults } from "./cron/websearch/scrape_results/task"
import { generateRagApiCallTask, cleanRagApiCallTask } from './cron/rag/api-call/task'
import { makeSliceJobs } from "./util/makeSliceJob"
import { generateUpdateSnapshotTask } from './cron/updateSnapshot/task'

import { formatDate } from '@chatrank/util'
import { SelectAnalyticsPrompt, SelectBrand, SelectInfraJobTask } from "@chatrank/db"
import { UpdateFrequency } from "@chatrank/db"
import { calculateUpdateFrequenciesToRun } from "./util/calculateUpdateFrequenciesToRun"

const JobRunRequest = z.object({
  dates: z.array(z.string()),
  ids: z.array(z.string()),
  all: z.boolean(),
  note: z.string().optional(),
  name: z.string().optional(),
  triggeredBy: z.string().optional(),
  useNativeRag: z.boolean().optional(),
})

const CronDataWorkflowParams = z.object({
  promptId: z.string(),
  date: z.string(),
  dependentDates: z.array(z.string()).optional(),
  jobRunId: z.string(),
  jobTaskId: z.string().optional(),
  useNativeRag: z.boolean().optional().default(false),
})

const uniq = <T>(data: T[]): T[] => {
  return [...(new Set(data)).values()]
}

export type CronDataWorkflowParams = z.infer<typeof CronDataWorkflowParams>

const JobConfig = {
  WebSearchQueries: 5,
  RagOutputs: 8, // gemini has an arbitrary limit of 8
  Jitter: [0.1, 0.3] as [number, number], // jitter range in seconds
  CitationSlices: 20,
  ScraperSlices: 12,
}


const randomSleep = async (step: WorkflowStep) => {
  const gap = JobConfig.Jitter[1] - JobConfig.Jitter[0]
  const seconds =  Math.floor(Math.random() * gap) + JobConfig.Jitter[0]
  await step.sleep(`sleep for a random amount (${seconds} seconds) to jitter workload`, `${seconds} seconds`)
}

type CommonParams = {
  dependencies: Dependencies,
  prompt: SelectAnalyticsPrompt,
  date: string,
  brand: SelectBrand,
  isCurrent: boolean,
  logger: Logger,
  useNativeRag: boolean,
}

const orgsUsingNativeRag = new Set([
  'org_m8syoii00rizro99',
  'org_m77jvbex1vne30fa',
])


export class CronDataWorkflow extends WorkflowEntrypoint<Env, CronDataWorkflowParams> {
  static async trigger(env: Env) {
    const { db } = loadDependencies(env, 'noCache')
    const date = formatDate(Date.now())

    const updates = calculateUpdateFrequenciesToRun(date)

    // get all orgs
    const orgs = await db.db.organizationEntitlements.loadByUpdateFrequency(updates)

    for (const org of orgs) {
      await CronDataWorkflow.triggerForOrganization(env, org.organizationId, date, updates)
    }
  }

  private static async triggerForOrganization(
    env: Env,
    organizationId: string,
    date: string,
    updates: UpdateFrequency[]
  ) {
    const { db } = loadDependencies(env, 'noCache')

    // get brands
    const brandIds = await db.db.brands.listAllIdsByOrganizations([organizationId])

    // get prompts
    const promptIds = await db.db.analytics.prompts.listAllIdByBrandIds(brandIds)

    const jobRun = await db.db.infra.jobRuns.create({
      name: `Generate Rankings Cron Run for ${date} (frequencies: ${updates.join(', ')})`,
      jobType: 'generate-rankings',
      triggeredBy: 'cron',
      metadata: {
        promptIds,
        date,
      },
    })

    for (const promptId of promptIds) {
      await env.CRON_DATA.create({
        params: { promptId, date, jobRunId: jobRun.id, useNativeRag: orgsUsingNativeRag.has(organizationId) },
      }) 
    }
  }

  static async handleJobRunRequest(env: Env, requestRaw: any) {
    const request = JobRunRequest.parse(requestRaw)
    const { db } = loadDependencies(env)
    if (env.DEV === 'true') {
      console.log('Running in dev mode, skipping jitter')
      JobConfig.Jitter = [0, 0]
    }

    const orgIds = request.ids.filter(id => id.startsWith('org_'))
    const brandIds = request.ids.filter(id => id.startsWith('brnd_'))
    const promptIdsInput = request.ids.filter(id => id.startsWith('alyt_prmpt'))

    let promptIds: string[] = []
    if (request.all) {
      promptIds = await db.db.analytics.prompts.listAllIds()
    } else {
      promptIds = uniq([
        ...(await db.db.analytics.prompts.listAllIdByOrganizations(orgIds)),
        ...(await db.db.analytics.prompts.listAllIdByBrandIds(brandIds)),
        ...(promptIdsInput),
      ])
    }

    const dates = request.dates
    if (dates.length === 0) {
      throw new Error('No dates provided')
    }

    if ((promptIds.length * dates.length) < 20) {
      // don't jitter/sleep on small runs to speed things up
      JobConfig.Jitter = [0, 0]
      JobConfig.ScraperSlices = 2
      JobConfig.CitationSlices = 2
    }

    const jobRun = await db.db.infra.jobRuns.create({
      name: request.name ?? `Generate Rankings Adhoc Run`,
      jobType: 'generate-rankings',
      triggeredBy: 'adhoc',
      note: request.note,
      metadata: {
        promptIds,
        all: request.all,
        dates,
        useNativeRag: request.useNativeRag ?? false,
        triggeredBy: request.triggeredBy,
      },
    })

    const [firstDate, ...dependentDates] = dates
    for (const promptId of promptIds) {
      await env.CRON_DATA.create({
        params: {
          promptId, date: firstDate, dependentDates, jobRunId: jobRun.id, useNativeRag: request.useNativeRag ?? false
        },
      }) 
    }
  }

  static async handleRetryRequest(env: Env, tasks: SelectInfraJobTask[]) {
    const { db } = loadDependencies(env, 'noCache')
    for (const jobTask of tasks) {
      const params = CronDataWorkflowParams.safeParse(jobTask.metadata.payload)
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
      await env.CRON_DATA.create({
        params: { ...params.data, jobTaskId: jobTask.id },
      })
    }
  }

  async generateTasks(commonParams: CommonParams): Promise<Task[]> {
    const { gptGeneralHigh, gemini } = commonParams.dependencies
    let tasks: Task[] = []

    if (commonParams.isCurrent && commonParams.useNativeRag) {
      // current data can use APIs directly
      tasks = [
        ...tasks,

        ['Clear RAG pipeline data', cleanRagApiCallTask(commonParams)],
        ...makeSliceJobs(JobConfig.RagOutputs, (base, value) => [
          `Generate RAG Results for ChatGPT Plus (${value + 1} / ${base})`,
          generateRagApiCallTask({
            ...commonParams,
            ai: gptGeneralHigh,
            searchEngine: 'bing',
            model: 'chat-gpt-plus',
          })
        ]),

        ...makeSliceJobs(JobConfig.RagOutputs, (base, value) => [
          `Generate RAG Results for Google Answers (${value + 1} / ${base})`,
          generateRagApiCallTask({
            ...commonParams,
            ai: gemini,
            searchEngine: 'google',
            model: 'google-answers',
          })
        ]),
        // scrape results
        ...makeSliceJobs(JobConfig.ScraperSlices, (base, value) => [
          `Scrape Web Results (${value + 1} / ${base})`,
          scrapeResults({ ...commonParams, slice: { base, value } })
        ]),
        
      ]
    } else {
      // historical data requires legacy custom RAG implementation rather than using APIs directly
      tasks = [
        ...tasks,
        ['Generate Queries For WebSearch', generateQueriesTask({
          ...commonParams,
          choices: JobConfig.WebSearchQueries,
        })],
  
        ['Generate Query Responses For WebSearch', generateQueryResponsesTask({
          ...commonParams,
          engines: ['google'], // only google supports historical search
        })],
  
        ...makeSliceJobs(JobConfig.ScraperSlices, (base, value) => [
          `Scrape Web Results (${value + 1} / ${base})`,
          scrapeResults({ ...commonParams, slice: { base, value } })
        ]),
  
        ['Generate RAG Rankings for GPT4.1', generateRagRankingsTask({
          ...commonParams,
          ai: gptGeneralHigh,
          searchEngine: 'google', // use google because bing doesn't support historical search
          model: 'chat-gpt-plus',
          choices: JobConfig.RagOutputs,
        })],
  
        ['Generate RAG Rankings for Google', generateRagRankingsTask({
          ...commonParams,
          ai: gemini,
          searchEngine: 'google',
          model: 'google-answers',
          choices: JobConfig.RagOutputs,
        })],
      ]
    }

    return [
      ...tasks,

      [`Generate Daily Rankings Summary for prompt`, generateDailyRankingsTask(commonParams)],

      ['Generate Summary Prompt', generatePromptTask(commonParams)],

      ['Cleanup Citations', cleanupCitationsTask(commonParams)],

      ...makeSliceJobs(JobConfig.CitationSlices, (base, value) => [
        `Generate Citations (${value + 1} / ${base})`,
        generateCitationsTask({ ...commonParams, slice: { base, value } })
      ]),

      ...makeSliceJobs(JobConfig.CitationSlices, (base, value) => [
        `Add Citation Authority (${value + 1} / ${base})`,
        generateAddCitationAuthorityTask({ ...commonParams, slice: { base, value } })
      ]),

      ['Update snapshot date', generateUpdateSnapshotTask(commonParams)],
    ]
  }

  async run(event: WorkflowEvent<CronDataWorkflowParams>, step: WorkflowStep) {
    const { promptId, date, dependentDates, jobTaskId } = event.payload
    const instanceIdRaw = ('instanceId' in event ? event.instanceId : undefined)
    const instanceId = typeof instanceIdRaw === 'string' ? instanceIdRaw : undefined
    const logger = PinoLogger().child({ jobTaskId, instanceId, promptId, date, jobType: 'cron-data' })
    const dependencies = loadDependencies(this.env, 'noCache')
    const { db } = dependencies

    logger.info('Running ranking job')

    // this week
    const isCurrent = date.localeCompare(formatDate(weekFloor(Date.now()))) >= 0
    
    // Setup
    await randomSleep(step)
    let jobTask: SelectInfraJobTask
    const jobCreatePayload = {
      jobRunId: event.payload.jobRunId,
      name: `Prompt simulations ${date} / ${promptId}`,
      status: 'running',
      workflowInstanceId: instanceId,
      workflowName: 'cron-data',
      progress: 0,
      metadata: {
        payload: event.payload,
        isCurrent,
      },
    }
    if (jobTaskId) {
      jobTask = await db.db.infra.jobTasks.loadById(jobTaskId)
      await db.db.infra.jobTasks.update(jobTaskId, jobCreatePayload)
    } else {
      jobTask = await db.db.infra.jobTasks.create(jobCreatePayload)
    }

    const prompt = await step.do("fetch prompt", () => db.db.analytics.prompts.loadById(promptId))
    const brand = await step.do("fetch brand", () => db.db.brands.loadById(prompt.brandId))
    logger.info(`Running CronDataWorkflow for ${prompt.prompt} (${brand.name})`)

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
      await this.generateTasks({
        dependencies,
        prompt,
        date,
        brand,
        isCurrent,
        logger,
        useNativeRag: event.payload.useNativeRag,
      }),
    )

    if (dependentDates && dependentDates.length > 0) {
      await step.sleep("sleep for (10 seconds) to trigger dependent jobs", "10 seconds")
      const [firstDependentDate, ...nextDependentDates] = dependentDates
      await this.env.CRON_DATA.create({
        params: {
          promptId,
          date: firstDependentDate,
          dependentDates: nextDependentDates,
          jobRunId: event.payload.jobRunId,
          useNativeRag: event.payload.useNativeRag,
        },
      }) 
    }

    await db.db.infra.jobTasks.update(jobTask.id, {
      status: 'completed',
      progress: 1,
    })
  }
}