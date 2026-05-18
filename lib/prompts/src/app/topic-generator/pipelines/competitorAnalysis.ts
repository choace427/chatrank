import { AbstractAI } from '../../../interface'
import { GeneratedTopic } from '../common/interface'

export const runCompetitorAnalysisPipeline = async (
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

  const competitorsString = await ai.getWebSearchCompletion([
    {
      role: 'user',
      content: `
        Who are the primary competitors or products of ${data.brandName} (${data.brandDomain})? Limit answer to at most 7. Only list notable ones the company would likely want to track in SEO. Briefly describe each.
        Return the answer in the following format:
        DO NOT return any other text other than the format below. DO NOT use markdown links or any other markdown formatting.

        Competitor 1||Description
        Competitor 2||Description
        Competitor 3||Description
        Competitor 4||Description
        Competitor 5||Description
      `,
    }
  ])
  const competitors = competitorsString.content.split('\n').map((competitor) => {
    if (competitor.trim() === '') {
      return []
    }
    if (!competitor.includes('||')) {
      console.log('Invalid competitor format', competitor)
      return []
    }
    const [competitorName, competitorDescription] = competitor.split('||')
    return [{
      prompt: `Alternatives to ${competitorName.trim()}`,
      justification: competitorDescription.trim(),
    }]
  })
  return [{
    topic: 'Competitors',
    source: 'competitors',
    justification: 'Track competitors to understand how you are performing relative to them',
    prompts: competitors.flat(),
  }]
}
