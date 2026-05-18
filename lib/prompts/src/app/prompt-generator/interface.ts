import z from 'zod'
import dedent from 'dedent'
import * as util from '../../util'

export const AIResponse = z.object({
  topic: z.string(),
  prompts: z.array(
    z.object({
      prompt: z.string(),
      description: z.string(),
    })
  ),
})

export type AIResponse = z.infer<typeof AIResponse>

export const AIResponseSchema = util.toSchema(AIResponse, 'ai_response')

export const typeSnippet = dedent`
  The response format will be valid JSON object with the following fields:
  - topic: A very short summary of the group of topics based on the goal and set of prompts
  - prompts: An array of prompts
    - prompt: A prompt that is likely to be relevant to the brand and provided context
    - description: A short description of the prompt

  Prompts are strings that a user would likely use to search for to find a brand - importantly something that is owned by a corporation or entity.
  Prompts should all be oriented towards creating a ranked list of results, eg "Best luxury sedans".
  Do not provide prompts that would yield open ended results or non entity owned results such as "When to visit Japan?" or "How can I build a JetSki?".
  Ideally prompts start with an upper case letter (sentence case).
  Generate at least 20 prompts.
`