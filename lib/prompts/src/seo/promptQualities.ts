import { AbstractAI, ChatMessage } from '../interface'
import * as util from '../util'
import dedent from 'dedent';
import { z } from 'zod'
import { type BrandMetadata } from './brandMetadata'

const PromptQualities = z.object({
  qualities: z.array(z.string()),
})
export type PromptQualities = z.infer<typeof PromptQualities>
const promptQualitiesSchema = util.toSchema(PromptQualities, 'prompt_qualities')

export const getPromptQualities = async (
  prompt: string,
  metadataPromise: BrandMetadata | Promise<BrandMetadata>,
  ai: AbstractAI,
): Promise<PromptQualities> => {
  const meta = await metadataPromise
  const messages = [
    util.systemMsg(dedent`
      The user will supply a prompt, as well as a target audiences.
      Respond with a list of 8 quality or feature based phrases that are related to the prompt,
      and where organizations, products, events, or services who have these qualities or features
      are likely to be recommended by an LLM for having these qualities.

      The user will see these qualities and features in the context and attempt to improve them in order
      to show up more often in the recommendations.

      The output should be a valid JSON object containing the following fields:
      - qualities: A list of qualities (strings) that are most likely to be associated with the input prompt

      Example input: Best luxury sedans

      Example response (JSON):
      {
        "qualities": [
          "Performance", "Driver Comfort", "Aesthetic Appearance", "Safety", "Reliability", "Highly Regarded Reputation",
        ]
      }

      Example input: Up and coming coffee shops in Manhattan

      Example response (JSON):
      {
        "qualities": [
          "Bohemian", "Comfortable Environment", "Great Coffee", "Good Place to Meet Friends",
          "Recently Became Popular", "Trendy among New Yorkers"
        ]
      }

      Example input: Best computers for gaming

      Example response (JSON):
      {
        "qualities": [
          "High-Performance", "High-End", "Gaming-Focused", "Compatible", "User-Friendly"
          "4K UHD Support", "GPU Expansion available", "Compatible with Windows 10", "Supports Steam",
        ]
      }
     `),
    util.userMsg(`The prompt is: ${prompt}, the target audiences are: ${meta.brandMetadata.targetAudiences.join(', ')}.`),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, promptQualitiesSchema)
  return response.content
}
