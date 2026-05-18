import { AppServerContext } from '../../context'
import { CompetitiveScores, loadCompetitiveScores } from './loadCompetitiveScores'
import { getSnapshotDate } from '../common/dates'
import { Cursor } from '@chatrank/util'

export type TopicTableData = {
  name: string
  occurrencePercentage: number
  competitiveScores: CompetitiveScores
  averageRank: number
  cursor: string
}

export const loadTopicTableData = async (ctx: AppServerContext, brandId: string): Promise<TopicTableData[]> => {
  const snapshotDate = await getSnapshotDate(ctx, brandId)
  if (!snapshotDate) {
    return []
  }
  const topics = await ctx.services.readDb.analytics.prompts.listTopicWithPromptIds({ brandId })

  const data = await Promise.all(topics.map(async (topic) => {
    const [totalCount, selfBrandOccurences, competitiveScores] = await Promise.all([
      ctx.services.readDb.pipeline.rankRagResults.getSumSamplesByPrompt(topic.promptIds, snapshotDate, snapshotDate),
      ctx.services.readDb.analytics.rankResults.getSelfBrandOccurencesByPrompts(topic.promptIds, snapshotDate, snapshotDate),
      loadCompetitiveScores(ctx, { brandId, promptIds: topic.promptIds }),
    ])
    const occurrencePercentage = totalCount === 0 ? 0 : selfBrandOccurences.sum / totalCount
    return {
      name: topic.topic,
      occurrencePercentage: occurrencePercentage,
      competitiveScores,
      averageRank: selfBrandOccurences.averageRank,
      cursor:  Cursor.make([`${occurrencePercentage}`]),
    }
  }))

  return data.sort((a, b) => b.occurrencePercentage - a.occurrencePercentage)
}