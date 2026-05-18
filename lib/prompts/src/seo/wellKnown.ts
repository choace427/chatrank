import { AbstractAI, ChatMessage } from '../interface'
import * as util from '../util'
import dedent from 'dedent';
import { z } from 'zod'

const HowWellKnown = z.object({
  howWellKnown: z.number(),
})
export type HowWellKnown = z.infer<typeof HowWellKnown>

const howWellKnownSchema = util.toSchema(HowWellKnown, 'how_well_known')
const samples = 3

export const getOneHowWellKnown = async (
  brandName: string,
  ai: AbstractAI,
): Promise<HowWellKnown> => {
  const messages = [
    util.systemMsg(dedent`
      Give a score from 0 to 1 of how well known this brand is.
      Brands that are universally known should get a score of 1.
      Brands that are very well known within a specific demographic or geo should get a score near 0.8
      Brands that are not well known should get a score near 0.2
      Brands that are very local or niche should get a score near 0.02

      Examples:
      Google: 0.932
      Amazon: 0.812
      Disney: 0.998
      BYD: 0.732
      Tesla: 0.817
      Slack: 0.62
      Six Flags Magic Mountain: 0.35
      Aeopay: 0.29
      A local coffee shop: 0.01

      Only respond with the number, not the name or any other data.
      
      The brand name is: ${brandName}
     `),
  ] as ChatMessage[]
  const response = await ai.getManyJSONCompletions(messages, howWellKnownSchema, samples) 
  let value = 0
  for (const r of response) {
    value += r.content.howWellKnown
  }
  return {
    howWellKnown: value / samples,
  }
}
