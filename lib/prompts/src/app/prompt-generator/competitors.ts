import { AbstractAI, ChatMessage } from '../../interface'
import * as util from '../../util'
import dedent from 'dedent'
import { AIResponse, AIResponseSchema, typeSnippet } from './interface'

export const getCompetitorsPrompts = async (
  description: string,
  classification: string,
  formData: string[],
  ai: AbstractAI
): Promise<AIResponse> => {
  const messages = [
    util.systemMsg(dedent`
      The user will provide a description or classification of competitors of their brand.
      Make sure to interpret this information as being relative to the brand name provided.
     `),
    util.systemMsg(typeSnippet),
    util.systemMsg(`Your prompts should be prompts that would yield these competitors or others in their space. Do not list them directly, unless in a comparison like "Best Tesla Alternatives".`),
    util.userMsg(`The brand is a ${classification} brand, their description is "${description}".`),
    util.userMsg(formData.join('\n')),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, AIResponseSchema)
  return response.content
}
