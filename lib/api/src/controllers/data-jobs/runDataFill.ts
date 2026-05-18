import { AppServerContext } from '../../context'
import { triggerRankingJob } from '../agent-os'
import { formatDate } from '@chatrank/util'

export const runDataFill = async (ctx: AppServerContext, brandId: string, dataFill?: 'none' | 'today'): Promise<void> => {
  if (dataFill === 'none') {
    return
  }
  await triggerRankingJob({
    agentOsUrl: ctx.env.config.AgentOsUrl,
    ids: [brandId],
    dates: [formatDate(Date.now())], // TODO could support backfill
    all: false,
    name: 'Ranking',
    note: `Auto created ${brandId} prompts from prompts creation`,
    useNativeRag: false,
  })
}