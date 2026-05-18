import { WorkflowEntrypoint, WorkflowEvent, WorkflowStep } from "cloudflare:workers"
import type { Env } from "~/context/env"
import { loadDependencies } from '~/context/dependencies'
import { loadPromptRankingReportData, PromptRankingReportParams } from '@chatrank/prompts'
import { reportReportPromises } from '../analytics/reportReportPromises'
import { measurePromises } from '../analytics/measurePromises'
import { RateLimits } from '@chatrank/integrations'

export type PromptRankingReportRunnerWorkflowParams = {
  durableObjectId: string
  params: PromptRankingReportParams
}

// Create your own class that implements a Workflow
export class PromptRankingReportRunnerWorkflow extends WorkflowEntrypoint<Env, PromptRankingReportRunnerWorkflowParams> {
  // Define a run() method
  async run(event: WorkflowEvent<PromptRankingReportRunnerWorkflowParams>, step: WorkflowStep) {
    // Define one or more steps that optionally return state.
    const { durableObjectId, params} = event.payload
    const { gptGeneralHigh, gemini, gptGeneralLow, tavily } = loadDependencies(this.env, 'cache', {
      openAIApiKey: this.env.FREE_TOOLS_OPENAI_API_KEY
    })
    const id = this.env.AGENT_OS.idFromName(durableObjectId)
    const agentDo = this.env.AGENT_OS.get(id)
    if (!agentDo) { 
      throw new Error('AgentOS not found')
    }

    await step.do("check rate limits", async () => {
      const rateLimited = await RateLimits.isSleeping(this.env.agentos_cache)
      if (rateLimited) {
        await agentDo.sendMessageToClient({ key: 'ReportRateLimited', value: {  } })
        throw new Error('Rate limited')
      }
    })

    await step.do("run report", async () => {
      const interval = setInterval(() => agentDo.sendMessageToClient({ key: 'Heartbeat', value: { } }), 500)
      const reportPromises = loadPromptRankingReportData(params, tavily, gptGeneralHigh, { gemini }, gptGeneralLow)
      const keys = Object.keys(reportPromises) as (keyof ReturnType<typeof loadPromptRankingReportData>)[];

      const analytics = measurePromises(reportPromises)
        .then(result =>
          reportReportPromises(result, `https://chatrank.ai/reports/prompt-ranking?brand=${encodeURIComponent(params.brand)}`, params.brand)
        )
        .catch(e => {
          console.error(e)
        })

      await Promise.all(keys.map(async (key) => {
        const update = await reportPromises[key]
        await agentDo.sendMessageToClient({
          key: 'ReportDataLoaded',
          value: {
            updates: {
              [key]: update
            }
          }
        })
      }))

      await analytics
      await agentDo.sendMessageToClient({ key: 'ReportComplete', value: { } })
      clearInterval(interval)
    })
  }
}