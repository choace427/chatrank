import { AbstractAI, ChatMessage } from '../../interface'
import * as util from '../../util'
import dedent from 'dedent'
import { AIResponse, AIResponseSchema, typeSnippet } from './interface'

export const getUserSegmentPrompts = async (
  description: string,
  classification: string,
  formData: string[],
  ai: AbstractAI
): Promise<AIResponse> => {
  const messages = [
    util.systemMsg(dedent`
      The user will provide a description or classification of a user segment of their brand.
      The topic name should describe the new user segment or cohort defined.
      Make sure to interpret this information as being relative to the brand name provided.
     `),
    util.systemMsg(typeSnippet),
    util.userMsg(`The brand is a ${classification} brand, their description is "${description}".`),
    util.userMsg(formData.join('\n')),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, AIResponseSchema)
  return response.content
}
