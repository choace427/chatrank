import { AppServerContext } from '../../context/AppServiceContext'
import { weighted } from '@chatrank/util'
import { getSnapshotDate } from '../common/dates'

export type CompetitiveScores = {
  score: number,
  rankingStrength: number
  citationStrength: number
  concentration: number
}

const calculateConcentration = async (
  ctx: AppServerContext,
  brandId: string,
  promptIds: string[],
  date: string
) => {
  const topPct = await ctx.services.readDb.analytics.rankResults.loadTopSumByPromptIds(promptIds, brandId, 120, date)
  let top30 = 0
  let sum = 0
  if (topPct.length === 0) {
    return 0
  }
  for (let i = 0; i < topPct.length; i++) {
    if (i < 30) {
      top30 += topPct[i]
    }
    sum += topPct[i]
  }
  return top30 / sum
}

export const loadCompetitiveScores = async (
  ctx: AppServerContext,
  filter: {
    brandId: string,
    topic?: string,
    promptIds?: string[]
  }
): Promise<CompetitiveScores> => {
  const dt = await getSnapshotDate(ctx, filter.brandId)

  if (!dt) {
    return {
      score: 0,
      concentration: 0,
      rankingStrength: 0,
      citationStrength: 0,
    }
  }

  const topicPromptIds = filter.topic ? await ctx.services.readDb.analytics.prompts.listAllIdsByTopic(filter.topic, filter.brandId) : []
  const promptIds = [...(filter.promptIds ?? []), ...topicPromptIds]

  const [citationRelevance, concentration] = await Promise.all([
    ctx.services.readDb.analytics.rankCitations.citationRelevanceByPromptIds(promptIds, dt),
    calculateConcentration(ctx, filter.brandId, promptIds, dt),
  ])
  const citationStrength = Math.max(0, Math.min(1, citationRelevance))
  const rankingStrength = Math.random()

  const score = weighted([
    { value: citationStrength, weight: 0.7 },
    { value: concentration, weight: 0.3 },
    // { value: rankingStrength, weight: 0.2 },
  ])

  return {
    score,
    concentration,
    rankingStrength,
    citationStrength,
  }
}

