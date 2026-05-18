import { AbstractAI, ChatMessage } from '../interface'
import * as prompts from './recommendedPrompts.prompts'
import * as util from '../util'
import uniqBy from 'lodash/uniqBy'
import { z } from 'zod'
import dedent from 'dedent'

import { youreSkilledPreamble } from '../common';
import type { BrandMetadata } from './brandMetadata'

const BrandRecommendedPrompts = z.object({
  recommendedPrompts: z.array(z.object({
    highlights: z.array(z.string()),
    prompt: z.string(),
    reason: z.string(),
  })),
})
const brandRecommendedPromptsSchema = util.toSchema(BrandRecommendedPrompts, 'brand_recommended_prompts')

export type BrandRecommendedPrompts = z.infer<typeof BrandRecommendedPrompts>
type Recommendation = BrandRecommendedPrompts['recommendedPrompts'][number]
type RecommendationResult = Recommendation & { id: string }
type BrandRecommendedPromptsResult =  { recommendedPrompts: RecommendationResult[] }
type BrandRecommendedPromptsResultWithCategories = { recommendedPrompts: (RecommendationResult & { category: string })[] }

const uid = () => Math.random().toString(36).slice(2, 9)

const getRecommendationsForBrandName = async (prompt: string, ai: AbstractAI): Promise<BrandRecommendedPromptsResult> => {
  const messages = [
    youreSkilledPreamble,
    util.systemMsg(prompt),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, brandRecommendedPromptsSchema)
  return {
    ...response.content,
    recommendedPrompts: response.content.recommendedPrompts.map((c) => ({ ...c, id: uid() })),
  }
}

export const reducePrompts = async (
  prompts: RecommendationResult[],
  brandName: string,
  meta: BrandMetadata,
  summaryAI: AbstractAI,
): Promise<BrandRecommendedPromptsResultWithCategories['recommendedPrompts']> => {
  const data = await summaryAI.getCompletion(
    [
      {
        role: 'system',
        content: dedent`
          A user will provide a list of prompts that are likely relevant to a brand.
          Return a list of prompts, removing those that are too higly overlapping as well as those that are unlikely to return a result matching the brand and it's verticals/niches/targetAudiences/description.
          Response should be a newline separated list of prompts, each prompt should have a category, separated by a pipe.
          When in doubt, keep prompts rather than discarding them.

          The brand is: ${brandName}
          The brand is a ${meta.brandMetadata.classification} ${meta.brandMetadata.location ? `in ${meta.brandMetadata.location}` : ''}
          The brand is in the verticals: ${meta.brandMetadata.verticals.join(', ')}
          The brand is in niches: ${meta.brandMetadata.niches.join(', ')}
          The brand is targeting audiences: ${meta.brandMetadata.targetAudiences.join(', ')}
          Here is a description of the brand: ${meta.brandMetadata.description}
        
          Example inputs for Tesla: Best luxury sedans\\nPopular cars for wealthy people\\nMost Popular EVs\\nBest sedans for luxury\\nBest time for a road trip
                  output: "Best luxury sedans|Luxury\\nPopular cars for wealthy people|Luxury\\nMost Popular EVs|Popularity"
        `,
      },
      {
        role: 'user',
        content: prompts.map(p => p.prompt).join('\n'),
      }
    ],
  )
  const filtered = new Map<string, string>()

  for (const line of data.content.split('\n')) {
    const [prompt, category] = line.split('|')
    filtered.set(prompt?.trim().toLocaleLowerCase(), category?.trim() ?? 'General')
  }

  const output = prompts
    .filter(p => filtered.has(p.prompt?.trim().toLocaleLowerCase()))
    .map(p => ({ ...p, category: filtered.get(p.prompt?.trim().toLocaleLowerCase()) ?? 'General' }))

  return output
}


export const getRecommendedPromptsForBrand = async (
  brandName: string,
  userPrompt: string | null,
  meta: BrandMetadata | Promise<BrandMetadata>,
  ai: AbstractAI,
  summaryAI: AbstractAI,
): Promise<BrandRecommendedPromptsResultWithCategories> => {
  const awaitedMeta = await meta
  const templates = Object.values(prompts).map(runTemplate => runTemplate(brandName, awaitedMeta))
  const promises = templates.map(template => getRecommendationsForBrandName(template, ai))
  const groupedRecommendations = await Promise.all(promises)

  // flatten
  const recommendedPrompts: BrandRecommendedPromptsResult['recommendedPrompts'] = []
  for (const group of groupedRecommendations) {
    recommendedPrompts.push(...group.recommendedPrompts)
  }

  if (userPrompt) {
    recommendedPrompts.push({
      id: uid(),
      highlights: [],
      prompt: userPrompt,
      reason: 'User supplied prompt',
    })
  }

  return {
    recommendedPrompts: await reducePrompts(uniqBy(recommendedPrompts, 'prompt'), brandName, awaitedMeta, summaryAI),
  }
}
