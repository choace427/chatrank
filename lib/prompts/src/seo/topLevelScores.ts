import { z } from 'zod'
import type { PromptRankings } from './queryResponse'
import type { HowWellKnown } from './wellKnown'
import { compareBrandName } from '@chatrank/util'

const Threshold = z.enum(['excellent', 'good', 'ok', 'poor'])
type Threshold = z.infer<typeof Threshold>

const ComponentScore = z.object({
  score: z.number(),
  threshold: Threshold,
  weight: z.number(),
  name: z.enum(['Niche Focus', 'Global Reach', 'Customer Alignment']),
})
type ComponentScore = z.infer<typeof ComponentScore>

const TopLevelScores = z.object({
  topLevelScores: z.object({
    score: z.number(),
    scoreThreshold: Threshold,
    componentScores: z.array(ComponentScore),
    visibility: z.number(),
    avgPosition: z.number(),
  })
})

export type TopLevelScores = z.infer<typeof TopLevelScores>

const scoreToThreshold = (score: number): Threshold => {
  if (score > 0.8) return 'excellent'
  if (score > 0.5) return 'good'
  if (score > 0.3) return 'ok'
  return 'poor'
}

// const calculateCustomerAlignment = async (
//   brandName: string,
//   metaDataPromise: BrandMetadata | Promise<BrandMetadata>,
//   ai: AbstractAI
// ): Promise<number> => {
//   const metaData = await metaDataPromise
//   const { targetAudiences, classification } = metaData.brandMetadata
//   const customerAlignmentPrompts: string[] = []
//   for (const audience of [...targetAudiences, 'unicorns', 'trees', 'children', 'democrats', 'republicans']) {
//     customerAlignmentPrompts.push(`Extremely high quality ${classification} for ${audience} as a population`)
//     // customerAlignmentPrompts.push(`${brandName} is well liked and respected by ${audience}`)
//     // customerAlignmentPrompts.push(`${brandName} is not well liked and respected by ${audience}`)
//   }
//   const result = await ai.getEmbeddings([`The ${classification} ${brandName}`, ...customerAlignmentPrompts])
//   const [brandEmbedding, ...customerEmbeddings] = result.results

//   const diffNormalized = customerEmbeddings
//     .map(embedding => util.cosineSimilarity(embedding[1], brandEmbedding[1]))
//     .map(similarity => (similarity + 1) / 2.0)

//   const avgSimilarity = diffNormalized.reduce((acc, similarity) => acc + similarity, 0) / diffNormalized.length

//   return clampProject(avgSimilarity, [0.3, 0.8], [0, 1])
// }

const scoreDetails = (
  brandName: string,
  rankings: PromptRankings
) => {
  let avgPosition = 0
  let countAppearances = 0
  const prompts = Object.keys(rankings)
  for (const prompt of prompts) {
    const ranking = rankings[prompt]
    const selfRank = ranking.recommendations.find(r => compareBrandName(r.name, brandName))
    const appearPct = (selfRank?.appearances || 0) / (ranking.samples || 1)
    if (selfRank) {
      avgPosition += (selfRank.averageRank * appearPct)
      countAppearances += appearPct
    }
  }
  return {
    visibility: (countAppearances / (prompts.length || 1)),
    avgPosition: avgPosition / (countAppearances || 1),
  }
}

const capScore = (score: number): number => {
  if (!score) return 0.1
  if (score > 1) return 1
  if (score < 0.1) return 0.1
  if (score < 0.3) return Math.round(score * 20) / 20
  return score
}

const calculateComponentScores = async (
  brandName: string,
  howWellKnownPromise: HowWellKnown | Promise<HowWellKnown>,
  promptRankingsPromise: PromptRankings | Promise<PromptRankings>,
): Promise<ComponentScore[]> => {
  let countAppearances = 0
  const rankings = await promptRankingsPromise
  const howWellKnown = await howWellKnownPromise
  const prompts = Object.keys(rankings)
    .map(prompt => ({
      prompt,
      ranking: rankings[prompt],
      selfRank: rankings[prompt].recommendations.find(r => compareBrandName(r.name, brandName))
    }))
    .sort((a, b) => (a.selfRank?.averageRank ?? Infinity) - (b.selfRank?.averageRank ?? Infinity))
  for (const item of prompts) {
    const { ranking, selfRank } = item
    const appearPct = (selfRank?.appearances || 0) / (ranking.samples || 1)
    if (selfRank) {
      countAppearances += appearPct
    }
  }
  const topN = prompts.filter((item) => ((item.selfRank?.appearances ?? 0) / item.ranking.samples) > 0.5).slice(0, 5)
  const nicheFocusScore = topN.reduce((acc, item) => {
    const { ranking, selfRank } = item
    const appearPct = (selfRank?.appearances || 0) / (ranking.samples || 1)
    if (selfRank && appearPct > 0.5) {
      return acc + (Math.max(0, 20 - selfRank.averageRank) / 20.0)
    }
    return acc
  }, 0) / (topN.length * 1.0)
  const globalReachFromPrompts = Math.min(((countAppearances / (prompts.length || 1) * 4) ** 1.5), 1)
  const globalReach = (globalReachFromPrompts * 0.3) + (howWellKnown.howWellKnown * 0.7)
  // const customerAlignment = await calculateCustomerAlignment(brandName, brandMetadataPromise, ai)

  return [
    {
      name: 'Global Reach',
      score: capScore(globalReach),
      threshold: scoreToThreshold(globalReach),
      weight: 0.3,
    },
    {
      name: 'Niche Focus',
      score: capScore(nicheFocusScore ?? 0.1),
      threshold: scoreToThreshold(nicheFocusScore),
      weight: 0.8,
    },
    // TODO - not working yet
    // {
    //   name: 'Customer Alignment',
    //   score: customerAlignment,
    //   threshold: scoreToThreshold(customerAlignment),
    //   weight: 0.2
    // },
  ]
}

const calculateCompositeScore = (scores: ComponentScore[]): number => {
  const denominator = scores.reduce((acc, score) => acc + score.weight, 0) * 1.0
  return (scores.reduce((acc, score) => acc + (score.score * score.weight), 0) / denominator)
}

export const getTopLevelScores = async (
  brandName: string,
  howWellKnownPromise: HowWellKnown | Promise<HowWellKnown>,
  promptRankingsPromise: PromptRankings | Promise<PromptRankings>
): Promise<TopLevelScores> => {
  const componentScores = await calculateComponentScores(
    brandName,
    howWellKnownPromise,
    promptRankingsPromise
  )
  const promptRankings = await promptRankingsPromise
  const compositeScore = capScore(calculateCompositeScore(componentScores))
  return {
    topLevelScores: {
      score: compositeScore,
      scoreThreshold: scoreToThreshold(compositeScore),
      componentScores,
      ...scoreDetails(brandName, promptRankings),
    }
  }
}
