import { AbstractAI, ChatMessage } from '../../interface'
import * as util from '../../util'
import dedent from 'dedent'
import { AIResponse, AIResponseSchema, typeSnippet } from './interface'

export const getOpenEndedPrompts = async (
  description: string,
  classification: string,
  formData: string[],
  ai: AbstractAI
): Promise<AIResponse> => {
  const messages = [
    util.systemMsg(dedent`
      The user will provide an open ended request of the type of prompts they want to see.
      Make sure to interpret this information as being relative to the brand name provided.
     `),
    util.systemMsg(typeSnippet),
    util.userMsg(`The brand is a ${classification} brand, their description is "${description}".`),
    util.userMsg(formData.join('\n')),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, AIResponseSchema)
  return response.content
}
