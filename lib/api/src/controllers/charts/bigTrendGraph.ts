import { AppServerContext } from '../../context'
import { LazyMap, SumMap, MinMaxString } from '@chatrank/util'
import { getSnapshotDate, getMonthWindowStart, getDatesInRange } from '../common/dates'

type BigTrendGraph = {
  dates: string[]
  cohorts: { key: string, values: (number | null)[] }[]
  entityNames?: Record<string, string>
  dataDateRange: [string, string] | null
}

type CohortKind = 'model' | 'topic' | 'prompt'

const loadSums = async (
  ctx: AppServerContext,
  brandId: string,
  startDate: string,
  endDate: string,
  promptIds: string[],
) => {
  return ctx.services.readDb.pipeline.rankRagResults.getSumSamplesByDatePromptIdModel(brandId, startDate, endDate, promptIds)
}


type MinimalSumRow = { count: number; date: string; model: string; promptId: string; }
type TopicPrompts = { topic: string, promptIds: string[] }[]
const cohortSums = (
  cohortKind: CohortKind,
  sums: MinimalSumRow[],
  topicPrompts: TopicPrompts,
): {
  sums: LazyMap<string, SumMap<string>>
  dataDateRange: [string, string] | null
} => {
  let dataDateRange: [string, string] | null = null
  
  const topicPromptMap = new Map<string, string>()
  topicPrompts.forEach((topicPrompt) => {
    topicPrompt.promptIds.forEach((promptId) => {
      topicPromptMap.set(promptId, topicPrompt.topic)
    })
  })
  const cohortMap = new LazyMap<string, SumMap<string>>(() => new SumMap<string>())
  for (const sum of sums) {
    dataDateRange = dataDateRange === null ? [sum.date, sum.date] : [MinMaxString.min(dataDateRange[0], sum.date), MinMaxString.max(dataDateRange[1], sum.date)]
    let cohortKey = sum.model
    if (cohortKind === 'topic') {
      const key = topicPromptMap.get(sum.promptId)
      if (!key) {
        continue
      }
      cohortKey = key
    }
    if (cohortKind === 'prompt') {
      cohortKey = sum.promptId
    }
    cohortMap.update(sum.date, (m) => m.add(cohortKey, sum.count))
  }
  return {
    sums: cohortMap,
    dataDateRange,
  }
}

type MinimalStatsRow = { date: string, totalOccurences: number, cohort: string }
const formatValuesForGraph = async (dates: string[], stats: MinimalStatsRow[], cohortSums: LazyMap<string, SumMap<string>>): Promise<BigTrendGraph['cohorts']> => {
  const dateCohorts = new LazyMap<string, SumMap<string>>(() => new SumMap<string>())
  const seenCohorts = new Set<string>()
  for (const stat of stats) {
    dateCohorts.update(stat.date, (m) => m.add(stat.cohort, stat.totalOccurences))
    seenCohorts.add(stat.cohort)
  }

  const cohorts = Array.from(seenCohorts).sort((a, b) => a.localeCompare(b))

  return cohorts.map((cohort) => {
    const values = dates.map((date) => {
      const numerator = dateCohorts.get(date).getNoLazy(cohort)
      const denominator = cohortSums.get(date).getNoLazy(cohort)
      if (numerator === undefined || denominator === undefined) return null
      return denominator === 0 ? 0 : numerator / denominator
    })
    return { key: cohort, values }
  })
}

const loadStats = async (
  ctx: AppServerContext,
  cohort: CohortKind,
  brandId: string,
  startDate: string,
  endDate: string,
  promptIds: string[],
): Promise<MinimalStatsRow[]> => {
  switch (cohort) {
    case 'prompt':
      return ctx.services.readDb.analytics.rankResults.getSelfStatSumsByDateAndPrompt(brandId, startDate, endDate, promptIds)
    case 'model':
      return ctx.services.readDb.analytics.rankResults.getSelfStatSumsByDateAndModel(brandId, startDate, endDate, promptIds)
    case 'topic':
      return ctx.services.readDb.analytics.rankResults.getSelfStatSumsByDateAndTopic(brandId, startDate, endDate, promptIds)
    default:
      const _exhaustiveCheck: never = cohort
      throw new Error(`unhandled cohort ${_exhaustiveCheck}`)
  }
}

const loadPromptNames = async (
  ctx: AppServerContext,
  promptIds: string[],
): Promise<Record<string, string>> => {
  const prompts = await ctx.services.readDb.analytics.prompts.loadByIds(promptIds)
  const entityNames: Record<string, string> = {}
  prompts.forEach((prompt) => {
    entityNames[prompt.id] = prompt.prompt
  })
  return entityNames
}

export const loadBigTrendGraph = async (
  ctx: AppServerContext,
  filter: { promptIds?: string[], topics?: string[], brandId: string },
  cohort: CohortKind,
): Promise<BigTrendGraph> => {
  const snapshotDate = await getSnapshotDate(ctx, filter.brandId)
  if (!snapshotDate) return { dates: [], cohorts: [], dataDateRange: null }
  const startDate = getMonthWindowStart(snapshotDate)
  const endDate = snapshotDate
  const dates = getDatesInRange(startDate, endDate)

  const promptTopics = await ctx.services.readDb.analytics.prompts.listTopicWithPromptIds(filter)
  const allPromptIds = promptTopics.flatMap(pt => pt.promptIds)
  const sums = await loadSums(ctx, filter.brandId, startDate, endDate, allPromptIds)

  const { sums: cohortedSums, dataDateRange } = cohortSums(cohort, sums, promptTopics)

  if (dataDateRange === null || dataDateRange[0] === dataDateRange[1]) {
    return {
      dates,
      cohorts: [],
      dataDateRange: null,
    }
  }

  const stats = await loadStats(ctx, cohort, filter.brandId, dataDateRange[0], dataDateRange[1], allPromptIds)

  const cohorts = await formatValuesForGraph(dates, stats, cohortedSums)
  if (cohort === 'prompt') {
    return {
      dates,
      cohorts,
      dataDateRange,
      entityNames: await loadPromptNames(ctx, allPromptIds),
    }
  }

  return {
    dates,
    cohorts,
    dataDateRange,
  }
}

