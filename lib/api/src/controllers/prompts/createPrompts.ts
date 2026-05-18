import { AppServerContext } from '../../context'
import { InsertAnalyticsPrompt, SelectAnalyticsPrompt } from '@chatrank/db'
import { triggerRankingJob } from '../agent-os'
import { formatDate } from '@chatrank/util'

export const createPrompts = async (ctx: AppServerContext, insertPrompts: InsertAnalyticsPrompt[], dataFill?: 'none' | 'today'): Promise<SelectAnalyticsPrompt[]> => {
  const prompts = await ctx.services.db.analytics.prompts.createBatch(insertPrompts)

  if (dataFill === 'none') {
    return prompts
  }

  await triggerRankingJob({
    agentOsUrl: ctx.env.config.AgentOsUrl,
    ids: prompts.map(p => p.id),
    dates: [formatDate(Date.now())], // TODO could support backfill
    all: false,
    name: 'Ranking',
    note: `Auto created ${prompts.length} prompts from prompts creation`,
    useNativeRag: false,
  })

  return prompts
}