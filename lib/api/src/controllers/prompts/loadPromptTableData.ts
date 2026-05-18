import { AppServerContext } from '../../context'
import { getSnapshotDate } from '../common/dates'
import { SelectPipelinePromptBrandRelativeScore } from '@chatrank/db'

export type PromptTableData = {
  id: string
  prompt: string
  topic: string
  averageRank: number
  occurrencePercentage: number
  cursor: string
  volumeScoreNormalized: number
  // competitiveScores: CompetitiveScores
}

export const loadPromptTableData = async (
  ctx: AppServerContext,
  brandId: string,
  topic?: string,
  limit: number = 20,
  cursor: string | null = null
): Promise<PromptTableData[]> => {
  const snapshotDate = await getSnapshotDate(ctx, brandId) ?? ''

  const prompts = await ctx.services.readDb.analytics.prompts.list({ brandId, topic, date: snapshotDate }, limit, cursor)
  const volumes = await ctx.services.readDb.pipeline.promptBrandRelativeScore.getLatestByPromptIds(prompts.map(p => p.id))
  const volumeLookup = new Map<string, SelectPipelinePromptBrandRelativeScore>()
  let max = 0
  let min = Infinity
  for (const volume of volumes) {
    volumeLookup.set(volume.promptId, volume)
    max = Math.max(max, volume.score)
    min = Math.min(min, volume.score)
  }

  const scale = (value?: number) => value === undefined ? 0 : (value - min) / (max - min)

  return prompts.map(p => ({
    ...p,
    volumeScoreNormalized: scale(volumeLookup.get(p.id)?.score) ?? 0,
  }))
}