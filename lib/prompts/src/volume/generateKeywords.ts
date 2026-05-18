import { AbstractAI, ChatMessage } from '../interface'
import * as util from '../util'
import dedent from 'dedent';
import { z } from 'zod'

const Keywords = z.object({
  keywords: z.array(z.object({
    keyword: z.string(),
    weight: z.number().gte(0).lte(1),
  })),
})

type Keywords = z.infer<typeof Keywords>
const keywordsSchema = util.toSchema(Keywords, 'keywords')

export const generateKeywords = async (
  ai: AbstractAI,
  prompt: string,
): Promise<Keywords> => {
  const messages = [
    util.systemMsg(dedent`
      You will be given a prompt that one might enter into a search engine or ai chat tool to find product or brand recommendations.
      In order to approxixmate the search volume of this prompt, you will return relavant keywords to the prompt that would occur
      in Google Trends.
      It is very important that you recommend keywords that are possible to appear in Google Trends and that are relevant to the prompt.
      For each keyword, you will assign a weight (0-1) of how much that prompt contributes to the keyword. In the future, we will use
      the weights to calculate the search volume of the prompt by multiplying the real search volume of the keyword by the weight and 
      summing them.
      Google Trends expects small, common queries, so do NOT return anything too niche or specific. If it's niche, break up into smaller
      component keywords. It is incredibly important that these keywords return data from google topics. If they don't, there will be trouble.
      The weights do not need to sum to 1, but should not surpass 1. If a prompt is unlikely to be asked relative to keywords, it is ok
      for the weights to be lower to reflect this.
      Return a valid JSON object with no other text. Do not explain or add code formatting blocks. Only return the JSON object.

      Here is an example:

      INPUT:
        What are the best vegan restaurants in NYC?

      OUTPUT:
      {
        "keywords": [
          {
            "keyword": "vegan restaurants",
            "weight": 0.3
          },
          {
            "keyword": "New York City",
            "weight": 0.01
          },
          {
            "keyword": "best restaurants NYC",
            "weight": 0.3
          },
        ]
      }
     `),
    util.userMsg(dedent`
      prompt: ${prompt}
    `),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, keywordsSchema)
  const { content } = response

  const sum = Math.max(content.keywords.reduce((acc, kw) => acc + Math.max(0, Math.min(1, kw.weight)), 0), 0.0001)
  const multiplyBy = (sum > 1) ? 1 / sum : 1

  return {
    keywords: content.keywords.map(kw => ({
      ...kw,
      weight: kw.weight * multiplyBy
    })),
  }
}
