import { AbstractAI, SearchAPI } from '../interface'
import { getBrandMetadata } from '../seo/brandMetadata'
import { getRecommendedPromptsForBrand } from '../seo/recommendedPrompts'
import { getPromptRankings, getOnePromptRanking } from '../seo/queryResponse'
import { getQualitySimilarity } from '../seo/qualitySimilarity'
import { getPromptQualities } from '../seo/promptQualities'
import { getOneWhyNoRank } from '../seo/whyNoRank'
import { getDisambiguation } from '../seo/disambiguation'
import { getPromptRelevanceScores } from '../seo/promptRelevance'
import { getTopLevelScores } from '../seo/topLevelScores'
import { getOneHowWellKnown } from '../seo/wellKnown'

export type PromptRankingReportParams = {
  brand: string
  prompt: string | null
  model: string | null
  competitorBrands: string[]
}

export type PromptRankingReportData = {
  brandMetadata: ReturnType<typeof getBrandMetadata>
  recommendedPrompts: ReturnType<typeof getRecommendedPromptsForBrand>
  promptRankings: ReturnType<typeof getPromptRankings>
  promptRelevanceScores: ReturnType<typeof getPromptRelevanceScores>
  qualitySimilarity: ReturnType<typeof getQualitySimilarity>
  alternateModelPromptRankings: ReturnType<typeof getOnePromptRanking>
  whyNoRanked: ReturnType<typeof getOneWhyNoRank>
  disambiguation: ReturnType<typeof getDisambiguation>
  topLevelScores: ReturnType<typeof getTopLevelScores>
  howWellKnown: ReturnType<typeof getOneHowWellKnown>
}

export const promptActionDescriptions: Record<keyof PromptRankingReportData, string> = {
  brandMetadata: 'Researching Brand',
  disambiguation: 'Researching Similarly Named Brands',
  alternateModelPromptRankings: 'Considering Alternate Model',
  recommendedPrompts: 'Recommending Prompts',
  promptRelevanceScores: 'Scoring Prompt Relevance',
  promptRankings: 'Running User Ranking Simulations',
  qualitySimilarity: 'Assessing Quality Similarity',
  whyNoRanked: 'Understanding Rank Performance',
  topLevelScores: 'Calculating Top Level Scores',
  howWellKnown: 'Assessing Brand Ubiquity',
}

export type PromptRankingReportDataResolved = {
  [key in keyof PromptRankingReportData]: Awaited<PromptRankingReportData[key]>
}

export const loadPromptRankingReportData = (
  { brand, prompt, model, competitorBrands }: PromptRankingReportParams,
  searchApi: SearchAPI,
  ai: AbstractAI,
  otherAis: Record<string, AbstractAI>,
  summaryAI: AbstractAI,
): PromptRankingReportData => {
  const otherAI = otherAis[model ?? 'gpt-4'] ?? ai
  const brandMetadata = getBrandMetadata(brand, ai, searchApi)
  const disambiguation = getDisambiguation(brand, ai)
  const recommendedPrompts = getRecommendedPromptsForBrand(brand, prompt, brandMetadata, ai, summaryAI)
  const promptRelevanceScores = recommendedPrompts
    .then(data => getPromptRelevanceScores(data.recommendedPrompts.map(p => p.prompt), brandMetadata, summaryAI))
  const promptRankings = recommendedPrompts
    .then(data => getPromptRankings(data.recommendedPrompts.map(p => p.prompt), brandMetadata, ai))
  
  const alternateModelPromptRankings = prompt ? getOnePromptRanking(prompt, brandMetadata, otherAI)
    : Promise.resolve({ samples: 20, recommendations: [] })
  
  const qualitySimilarity = prompt ? getPromptQualities(prompt, brandMetadata, ai).then(qualities => getQualitySimilarity(qualities.qualities, brand, competitorBrands, ai)) : Promise.resolve({ affinities: [] })

  const whyNotRanked = prompt ? getOneWhyNoRank(brand, prompt, otherAI) : Promise.resolve({ reason: '' })

  const howWellKnown = getOneHowWellKnown(brand, ai)
  const topLevelScores = getTopLevelScores(brand, howWellKnown, promptRankings)

  const promises = {
    brandMetadata,
    disambiguation,
    recommendedPrompts,
    promptRankings,
    promptRelevanceScores,
    qualitySimilarity,
    alternateModelPromptRankings,
    whyNoRanked: whyNotRanked,
    topLevelScores,
    howWellKnown,
  } 
  
  return promises
}
