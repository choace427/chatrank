import { AbstractAI, ChatMessage } from '../interface'
import * as util from '../util'
import dedent from 'dedent'
import { z } from 'zod'

const Disambiguation = z.object({
  options: z.array(
    z.object({
      brand: z.string(),
      description: z.string(),
    })
  ),
})
export type Disambiguation = z.infer<typeof Disambiguation>
const DisambiguationSchema = util.toSchema(Disambiguation, 'disambiguation')


export const getDisambiguation = async (brand: string, ai: AbstractAI): Promise<Disambiguation> => {
  const messages = [
    util.systemMsg(dedent`
      The user will provide a brand name, and you will respond with a JSON object containing a
      list of potential brands that match the input.
      Return an empty list if the brand is clear or you do not know the brand.
      The JSON object should have a key "options", which is an array of objects with the following
      fields:
      - brand: The name of the brand
      - description: A description of the brand

      Example input: Calendar

      Example response (JSON):
      {
        "options": [
          { brand: "Google Calendar", description: "A calendar service provided by Google." },
          { brand: "Outlook Calendar", description: "A calendar service provided by Microsoft." },
          { brand: "Apple Calendar", description: "A calendar service provided by Apple." },
          { brand: "Marie Callender's", description: "A restaurant chain." }
        ]
      }

      Example input: Tesla Model 3

      Example response (JSON):
      {
        "options": []
      }

      Example input: somethingnonesense

      Example response (JSON):
      {
        "options" :[]
      }

      Make sure to respond with valid fields even when you don't know the brand. Use a best guess, and do not respond with Unknown, null, or false.
     `),
    util.userMsg(`The brand is: ${brand}`),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, DisambiguationSchema)
  return response.content
}
