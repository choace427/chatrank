import { AgentOS } from '~/durable-objects/agent-os';
import type { Env } from '~/context/env'
import { verifyAuthHeader } from '@chatrank/interface/agent/auth'
import { fetchAsMarkdown } from './debug/scrape/fetchAsMarkdown'
import { MessageBatch } from "@cloudflare/workers-types";
import { StripeSyncConsumer } from './consumers/stripe-sync/StripeSyncConsumer'
import { SiteScraperDomainConsumer } from './consumers/site-scraper/SiteScraperDomainConsumer'
import { SiteScraperPageConsumer } from './consumers/site-scraper/SiteScraperPageConsumer'
import { apiRouter } from './api/router'
import { controllers, loadServerContext } from '@chatrank/api'

export {
  PromptRankingReportRunnerWorkflow,
} from './workflows/PromptRankingReportRunnerWorkflow'
import {
	CronDataWorkflow,
} from './workflows/CronDataWorkflow'
import {
	JobTaskStatusUpdaterWorkflow,
} from './workflows/JobTaskStatusUpdaterWorkflow'
import {
	SearchVolumePipelineWorkflow,
} from './workflows/SearchVolumePipelineWorkflow'
import { loadJobTasks } from './workflows/util/loadJobTasks'

// Export the Durable Object class
export { AgentOS, CronDataWorkflow, JobTaskStatusUpdaterWorkflow, SearchVolumePipelineWorkflow };

const Crons = {
	HourlyCheckerCron: '0 * * * *',
	CronDataWorkflow: '0 2 * * *', // 2am daily
	SiteScraperCron: '0 3 * * *', // 3am daily
	JobTaskStatusUpdaterWorkflow: '*/5 * * * *', // every 5 minutes
	SyncStripeCron: '*/15 * * * *', // every 15 minutes
}

const Queues = {
	StripeSync: 'billing-stripe-sync',
	SiteScraperScrapePageRequest: 'site-scraper-scrape-page-request',
	SiteScraperScrapeDomainRequest: 'site-scraper-scrape-domain-request',
}

export default {
	async queue(batch: MessageBatch, env: Env, ctx: ExecutionContext): Promise<void> {
    switch (batch.queue) {
      case Queues.StripeSync:
        await StripeSyncConsumer.handle(batch, env)
        break;
      case Queues.SiteScraperScrapePageRequest:
        await SiteScraperPageConsumer.handle(batch, env)
        break;
      case Queues.SiteScraperScrapeDomainRequest:
        await SiteScraperDomainConsumer.handle(batch, env)
        break;
      default:
				console.log('Unknown queue', batch.queue)
				throw new Error(`[ChatRank Assertion] Unknown queue: ${batch.queue} - note - this is not a cloudflare exception!`)
    }
  },
	async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext) {
		if (controller.cron === Crons.CronDataWorkflow) {
			console.log('Running CronDataWorkflow - handler')
			await CronDataWorkflow.trigger(env)
		}

		if (controller.cron === Crons.JobTaskStatusUpdaterWorkflow) {
			console.log('Running JobTaskStatusUpdaterWorkflow - handler')
			await JobTaskStatusUpdaterWorkflow.trigger(env)
		}

		if (controller.cron === Crons.SiteScraperCron) {
			console.log('Running SiteScraperCron - handler')
			await SiteScraperDomainConsumer.triggerAll(env)
		}

		if (controller.cron === Crons.HourlyCheckerCron) {
			console.log('Running CheckerHourly - handler')
			await controllers.infra.checker.run(await loadServerContext({ cloudflare: { env } }, 'service-context'))
		}

		if (controller.cron === Crons.SyncStripeCron) {
			console.log('Running SyncStripeCron - handler')

			await StripeSyncConsumer.triggerAll(env)
		}
	},
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		const url = new URL(request.url)
    if (url.pathname === "/reports/prompt-ranking") {
      const upgradeHeader = request.headers.get('Upgrade');
      if (!upgradeHeader || upgradeHeader !== 'websocket') {
        return new Response('Durable Object expected Upgrade: websocket', { status: 426 });
      }

			const [id, agentDo] = AgentOS.create(env);

      await agentDo.setId(id)

      return await agentDo.fetch(request);
    }

		if (url.pathname === '/') {
			return new Response(`
				<!DOCTYPE html>
				<html>
					<body>
						<h1>Agent OS</h1>
						<p>You likely want to go to <a href="https://chatrank.ai">chatrank.ai</a></p>
					</body>
				</html>
			`, {
				headers: {
					'Content-Type': 'text/html',
				},
			});
		}

		if (url.pathname.startsWith('/api')) {
			return apiRouter.fetch(request, env, ctx)
		}

		const res = await verifyAuthHeader(request.headers)
		if (!res.ok) {
			console.log('Unauthorized', res.reason)
			return new Response(res.reason, { status: 401 })
		}

		if (url.pathname === '/util/template/markdown' && request.method === 'POST') {
			const body = await request.json();
			const markdown = await fetchAsMarkdown((body as { url: string }).url)
			return new Response(markdown, { status: 200, headers: { 'Content-Type': 'text/markdown' } })
		}

		if (url.pathname === '/jobs/scraper' && request.method === 'POST') {
			const body = await request.json();
			console.log('Triggering scraper job', body)
			const result = await SiteScraperDomainConsumer.triggerFromWebRequest(env, body)
			return new Response(JSON.stringify(result), {
				status: 200,
				headers: {
					'Content-Type': 'application/json',
				},
			});
		}

		if (url.pathname === '/jobs/rankings' && request.method === 'POST') {
			const body = await request.json();
			await CronDataWorkflow.handleJobRunRequest(env, body)
			return new Response(null, {
				status: 200,
				headers: {
					'Content-Type': 'text/plain',
				},
			});
		}

		if (url.pathname === '/jobs/retry' && request.method === 'POST') {
			const body = await request.json();
			const tasks = await loadJobTasks(env, body)
			console.log('retrying tasks', tasks)
			await CronDataWorkflow.handleRetryRequest(env, tasks.filter(task => task.workflowName === 'cron-data'))
			await SearchVolumePipelineWorkflow.handleRetryRequest(env, tasks.filter(task => task.workflowName === 'search-volume-pipeline'))
			await SiteScraperPageConsumer.handleRetryRequest(env, tasks.filter(task => task.workflowName === 'site-scraper'))
			return new Response(null, {
				status: 200,
				headers: {
					'Content-Type': 'text/plain',
				},
			});
		}

		if (url.pathname === '/jobs/search-volume' && request.method === 'POST') {
			const body = await request.json();
			await SearchVolumePipelineWorkflow.handleJobRunRequest(env, body)
			return new Response(null, {
				status: 200,
				headers: {
					'Content-Type': 'text/plain',
				},
			});
		}

    return new Response(null, {
      status: 400,
      statusText: 'Bad Request',
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  }
} satisfies ExportedHandler<Env>;
