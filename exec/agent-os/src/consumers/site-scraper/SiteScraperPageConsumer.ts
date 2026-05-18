import { MessageBatch } from "@cloudflare/workers-types";
import type { Env } from "~/context/env"
import PinoLogger, { Logger } from 'pino'
import { batch } from '@chatrank/util'
import { z } from 'zod'
import { loadServerContext } from "@chatrank/api";
import { runTasks } from "~/queues-framework/runTasks";
import { loadDependencies } from "~/context/dependencies"
import { SelectInfraJobTask } from "@chatrank/db"
import * as scraper from '../../tasks/scraper'

const JobConfig = {
  PageScraper: {
    Jitter: [0, 1] 
  }
} as const

const SiteScraperPageMessage = z.object({
  brandId: z.string(),
  jobRunId: z.string(),
  jobTaskId: z.string(),
  url: z.string(),
  isBotScrapable: z.boolean(),
})

type SiteScraperPageMessage = z.infer<typeof SiteScraperPageMessage>

export class SiteScraperPageConsumer {
  private static async processMessage(message: SiteScraperPageMessage, env: Env) {
    const ctx = await loadServerContext({ cloudflare: { env } }, 'service-context')
    const dependencies = loadDependencies(env)
    const { brandId, jobRunId, url, isBotScrapable, jobTaskId } = message
    console.log('Processing message for page scrape', url)
    let logger: Logger = PinoLogger().child({ jobType: 'site-scraper', jobUrl: url, brandId })
    const brand = await ctx.services.readDb.brands.loadById(brandId)

    const { db } = ctx.services
    const jobTask = await db.infra.jobTasks.loadById(jobTaskId)
    logger = logger.child({ jobTaskId: jobTask.id })

    await db.infra.jobTasks.update(jobTaskId, {
      progress: 0,
      status: 'running',
      metadata: {
        ...jobTask.metadata,
        message,
      }
    })

    const common = {
      jobRunId,
      dependencies,
      url,
      isBotScrapable,
      brand,
      logger,
      jobTaskId: jobTask.id,
    }
    

    await runTasks(JobConfig.PageScraper.Jitter, logger,
      async (name, step, progress, total) => {
        logger.info(`Running ${name} (${step + 1}/${total})`)
        await ctx.services.db.infra.jobTasks.update(common.jobTaskId, {
          progress,
          status: 'running',
        })
      },
      [
        ['Ensure page exists', scraper.ensurePageExists(common)],
        ['Generate Snapshot', scraper.generateSnapshot(common)],
        ['Generate Facts', scraper.generateFacts(common)],
        ['Generate Validations', scraper.generateValidations(common)],
        // todo - here we should check if all done, and if so run cosine similarity based jobs
      ]
    )

    await ctx.services.db.infra.jobTasks.update(common.jobTaskId, {
      progress: 1,
      status: 'completed',
    })
  }
  static async handle(batch: MessageBatch, env: Env) {
    const ctx = await loadServerContext({ cloudflare: { env } }, 'service-context')
    console.log('Starting StripeSyncConsumer.handle', batch.messages.length)

    for (const rawMessage of batch.messages) {
      const parsedMessage = SiteScraperPageMessage.safeParse(rawMessage.body)
      if (!parsedMessage.success) {
        console.error('Invalid message', rawMessage.body)
        continue
      }
      const message = parsedMessage.data
      try {
        await SiteScraperPageConsumer.processMessage(message, env)
      } catch (error) {
        console.error('Error processing message', error)
        await ctx.services.db.infra.jobTasks.update(message.jobTaskId, {
          status: 'failed',
        })
      }
    }
  }

  static async handleRetryRequest(env: Env, tasks: SelectInfraJobTask[]) {
    const { db } = loadDependencies(env, 'noCache')
    for (const jobTask of tasks) {
      const message = SiteScraperPageMessage.parse(jobTask.metadata.message)
      await db.db.infra.jobTasks.update(jobTask.id, {
        status: 'pending',
        progress: 0,
        started: Date.now(),
      })
      await env.QUEUE_PRODUCER__SITE_SCRAPER_SCRAPE_PAGE_REQUEST.send({
        brandId: jobTask.brandId,
        jobRunId: jobTask.jobRunId,
        jobTaskId: jobTask.id,
        url: message.url,
        isBotScrapable: message.isBotScrapable,
      })
    }
  }

  static async triggerPageScrapes(env: Env, args: {
    brandId: string,
    jobRunId: string,
    pages: {
      url: string,
      isBotScrapable: boolean,
    }[]
  }) {
    const { pages, brandId, jobRunId } = args
    const pagesToProcess = pages.slice(0, 500)
    const ctx = await loadServerContext({ cloudflare: { env } }, 'service-context')
    const jobTasks = []
    for (const pageBatch of batch(pagesToProcess, 10)) {
      const nextJobTasks = await ctx.services.db.infra.jobTasks.createMany(pageBatch.map(page => ({
        brandId,
        jobRunId,
        name: `Page scraper for ${page.url}`,
        status: 'running',
        workflowName: 'site-scraper',
        progress: 0,
        metadata: {
          url: page.url,
          brandId,
        },
      })))
      jobTasks.push(...nextJobTasks)
    }
    for (const page of pagesToProcess) {
      console.log('Triggering page scrape', page.url)
      const jobTask = jobTasks.find(jobTask => jobTask.metadata.url === page.url)
      if (!jobTask) {
        console.error('Job task not found', page.url)
        continue
      }
      const message = {
        brandId,
        jobRunId,
        jobTaskId: jobTask.id,
        url: page.url,
        isBotScrapable: page.isBotScrapable,
      } satisfies SiteScraperPageMessage
      await ctx.services.db.infra.jobTasks.update(jobTask.id, {
        metadata: {
          ...jobTask.metadata,
          message,
        },
      })
      await env.QUEUE_PRODUCER__SITE_SCRAPER_SCRAPE_PAGE_REQUEST.send(message) 
    }
  }
}