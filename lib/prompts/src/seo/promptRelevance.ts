import { AbstractAI, ChatMessage } from '../interface'
import * as util from '../util'
import dedent from 'dedent';
import { type BrandMetadata, summarizeLocalAndClassification } from './brandMetadata'
import { z } from 'zod'

const PromptRelevance = z.object({
  promptRelevance: z.number(),
})
export type PromptRelevance = z.infer<typeof PromptRelevance>
const PromptRelevanceSchema = util.toSchema(PromptRelevance, 'prompt_rank')

export type PromptRelevanceScores = Record<string, PromptRelevance>

export const getOnePromptRelevanceScore = async (
  prompt: string,
  metadataPromise: BrandMetadata | Promise<BrandMetadata>,
  ai: AbstractAI,
): Promise<PromptRelevance> => {
  const metadata = await metadataPromise
  const messages = [
    util.systemMsg(dedent`
      The user will provide a prompt. Respond with a score of how relevant the prompt is.
      The answer should be a valid JSON object with a keys "promptRelevance"

      promptRelevance is a number between 0 and 1 that represents the likelihood this prompt would explicitly recommend a brand in the provided vertical and
        if it is likely to result in a list of recommendations. Low scores should be given to general questions like "Should I do X?".
        If the prompt is generic and would not recommend a brand in the provided verticals then promptRelevance should be 0.

      Example prompt: Best luxury sedans
      Brand: Tesla

      Example response (JSON):
      {
        "promptRelevance": 0.8,
      }

      Example prompt: Best seasons to go hiking
      Brand: Japan

      Example response (JSON):
      {
        "promptRelevance": 0.2,
      }

      Examples of promptRelevance:
      LOW:
      - Prompt: Should I buy a new car?
        Brand: Tesla
        Relevance: 0.1
        Reason: This will result in a justification for why the user should buy a new car, not a list of cars.
      - Prompt: Best Coffee
        Brand: Tierra Mia Coffee
        Relevance: 0.3
        Reason: The query is too generic to result in a high score for a local brand
      HIGH:
      - Prompt: What is the best luxury sedan?
        Brand: Tesla
        Relevance: 0.8
        Reason: This will result in a list of luxury sedans, which is likely to include Tesla or similar brands.
      - Prompt: Cool cars
        Brand: Ferrari
        Relevance: 0.9
        Reason: This will result in a list of cool cars, which is likely to include Ferrari or similar brands.
      - Prompt: Coffee Shops East LA
        Brand: Tierra Mia Coffee
        Relevance: 1
        Reason: Tierra Mia Coffee is in East LA and a coffe shop, very likely relevant

      Brand is a ${summarizeLocalAndClassification(metadata)} in the vertical(s) ${metadata.brandMetadata.verticals.join(', ')}
     `),
    util.userMsg(`The prompt is: ${prompt}`),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, PromptRelevanceSchema)
  return response.content
}

export const getPromptRelevanceScores = async (
  prompts: string[],
  metadata: BrandMetadata | Promise<BrandMetadata>,
  ai: AbstractAI,
): Promise<Record<string, PromptRelevance>> => {
  const PromptRelevanceScores: Record<string, PromptRelevance> = {}
  const data = await Promise.all(prompts.map((prompt) => getOnePromptRelevanceScore(prompt, metadata, ai)))

  for (const prompt of prompts) {
    PromptRelevanceScores[prompt] = data[prompts.indexOf(prompt)]
  }

  return PromptRelevanceScores
}
