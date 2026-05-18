import { AbstractAI, ChatMessage } from '../interface'
import * as util from '../util'
import dedent from 'dedent';
import { z } from 'zod'

const WhyNotRanked = z.object({
  reason: z.string(),
})
export type WhyNotRanked = z.infer<typeof WhyNotRanked>

export const getOneWhyNoRank = async (
  brandName: string,
  prompt: string,
  ai: AbstractAI,
): Promise<WhyNotRanked> => {
  const messages = [
    util.systemMsg(dedent`
      You didn't include ${brandName} in your list of results for the query ${prompt}. I want to understand specifically what made it so
      ${brandName} was not included. You should start your response with "${brandName} was not ranked because".
      Please limit your response to a 3 sentence summary. It may help you to think about the full answer first
      and then summarize into 3 sentences.
     `),
  ] as ChatMessage[]
  const response = await ai.getCompletion(messages)
  return {
    reason: response.content
  }
}
