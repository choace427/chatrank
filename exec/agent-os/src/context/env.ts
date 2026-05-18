import type { Workflow, Queue } from '@cloudflare/workers-types'
import type { AgentOS } from "~/durable-objects/agent-os"
import type { PromptRankingReportRunnerWorkflowParams } from "~/workflows/PromptRankingReportRunnerWorkflow"
import type { CronDataWorkflowParams } from "~/workflows/CronDataWorkflow"
import type { SecretsEnv } from '@chatrank/config'
import type { JobTaskStatusUpdaterWorkflowParams } from '~/workflows/JobTaskStatusUpdaterWorkflow'
import type { SearchVolumePipelineWorkflowParams } from '~/workflows/SearchVolumePipelineWorkflow'

export type Env = SecretsEnv & {
  AGENT_OS: DurableObjectNamespace<AgentOS>;
  PROMPT_RANKING_REPORT_RUNNER: Workflow<PromptRankingReportRunnerWorkflowParams>
  JOB_TASK_STATUS_UPDATER: Workflow<JobTaskStatusUpdaterWorkflowParams>
  CRON_DATA: Workflow<CronDataWorkflowParams>
  SEARCH_VOLUME_PIPELINE: Workflow<SearchVolumePipelineWorkflowParams>
  QUEUE_PRODUCER__BILLING_STRIPE_SYNC: Queue
  QUEUE_PRODUCER__SITE_SCRAPER_SCRAPE_PAGE_REQUEST: Queue
  QUEUE_PRODUCER__SITE_SCRAPER_SCRAPE_DOMAIN_REQUEST: Queue
  agentos_cache: KVNamespace;
  chatrankworkercache: KVNamespace;
  CLOUDFLARE_API_KEY: string;
  DEV: string | undefined;
}