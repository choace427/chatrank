import { AppServerContext } from '../../context'
import { getSnapshotDate, getMonthWindowStart } from '../common/dates'

const loadSums = async (
  ctx: AppServerContext,
  brandId: string,
  date: Promise<string | null>,
) => {
  const dt = await date
  if (dt === null) return []
  return ctx.services.readDb.pipeline.rankRagResults.getSumSamplesByDatePromptIdModel(brandId, getMonthWindowStart(dt), dt)
}

const generatePercentage = <T extends { date: string, totalOccurences: number, model?: string, topic?: string }>(
  cohort: 'model' | 'topic',
  sums: { date: string, count: number, promptId: string, model: string }[],
  values: T[],
  promptTopics: { topic: string, promptIds: string[] }[],
): (T & { occurrencePercentage: number })[] => {
  const totalsByDate = new Map<string, number>()
  const promptTopicMap = new Map<string, string>()
  promptTopics.forEach((promptTopic) => {
    promptTopic.promptIds.forEach((promptId) => {
      promptTopicMap.set(promptId, promptTopic.topic)
    })
  })
  sums.forEach((total) => {
    const cohortKey = cohort === 'model' ? total.model : promptTopicMap.get(total.promptId)
    const key = `${total.date}::${cohortKey}`
    totalsByDate.set(key, (totalsByDate.get(key) ?? 0) + total.count)
  })
  return values.map((value) => {
    const cohortKey = cohort === 'model' ? value.model : value.topic
    const key = `${value.date}::${cohortKey}`
    const total = totalsByDate.get(key) ?? 0
    return {
      ...value,
      occurrencePercentage: total === 0 ? 0 : value.totalOccurences / total,
    }
  })
}

const loader = async <T extends { date: string, totalOccurences: number }>(
  cohort: 'model' | 'topic',
  sums: ReturnType<typeof loadSums>,
  data: Promise<T[]>,
  promptTopicsPromise: Promise<{ topic: string, promptIds: string[] }[]>,
) => {
  const [totalCount, selfStatSums, promptTopics] = await Promise.all([
    sums,
    data,
    promptTopicsPromise,
  ])

  return generatePercentage(cohort, totalCount, selfStatSums, promptTopics)
}



export const loadVisibilitySummaryGraph = async (ctx: AppServerContext, brandId: string) => {
  const snapshotDate = getSnapshotDate(ctx, brandId)

  const sums = loadSums(ctx, brandId, snapshotDate)
  const promptTopics = ctx.services.readDb.analytics.prompts.listTopicWithPromptIds({ brandId })
  return {
    model: await loader('model', sums, snapshotDate.then(dt => dt === null ? [] : ctx.services.readDb.analytics.rankResults.getSelfStatSumsByDateAndModel(brandId, getMonthWindowStart(dt), dt)), promptTopics),
    topic: await loader('topic', sums, snapshotDate.then(dt => dt === null ? [] : ctx.services.readDb.analytics.rankResults.getSelfStatSumsByDateAndTopic(brandId, getMonthWindowStart(dt), dt)), promptTopics),
  }
}


