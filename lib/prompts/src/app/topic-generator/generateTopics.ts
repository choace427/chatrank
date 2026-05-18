import { AbstractAI } from '../../interface'
import { runProductsLaunchesPipeline } from './pipelines/productLaunches'
import { runRecentBlogPostPipeline } from './pipelines/recentBlogPost'
import { runCompetitorAnalysisPipeline } from './pipelines/competitorAnalysis'
import { runMainOfferingPipeline } from './pipelines/mainOffering'
import { GeneratedTopic } from './common/interface'

export const generateTopics = async (
  ai: AbstractAI,
  data: {
    brandName: string
    brandDomain: string
    brandDescription: string
    brandClassification: string
    userPersonas: string
    verticals: string
  },
): Promise<GeneratedTopic[]> => {

  try {
    const allTopics = await Promise.all([
      runProductsLaunchesPipeline(ai, data),
      runRecentBlogPostPipeline(ai, data),
      runCompetitorAnalysisPipeline(ai, data),
      runMainOfferingPipeline(ai, data),
    ])
    return allTopics.flat()
  } catch (e) {
    console.error('Failed to generate topics', e)
    throw e
  }
}
