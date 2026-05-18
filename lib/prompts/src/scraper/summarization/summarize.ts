import { AbstractAI, ChatMessage } from '../../interface'
import * as util from '../../util'
import dedent from 'dedent';

export const getMarkdownSummary = async (
  ai: AbstractAI,
  markdown: string,
): Promise<string> => {
  const messages = [
    util.systemMsg(dedent`
      You will be given a markdown formatted webpage. Summarize it in 1-2 sentences.
     `),
    util.userMsg(dedent`
      website:
      ${markdown}
    `),
  ] as ChatMessage[]
  const response = await ai.getCompletion(messages)
  const { content } = response

  return content
}

const maxActualTokens = 8192
const bufferForTokens = 300
export const getMarkdownContentOnly = async (
  ai: AbstractAI,
  markdown: string,
): Promise<string> => {
  const messages = [
    util.systemMsg(dedent`
      You will be given a markdown formatted webpage.
      Return only the content of the page.
      Remove any headers, footers, or metadata that is not core page content.
     `),
    util.userMsg(dedent`
      website:
      ${markdown}
    `),
  ] as ChatMessage[]
  const response = await ai.getCompletion(messages, { outputTokenLimit: maxActualTokens - bufferForTokens })
  const { content } = response

  return content
}
