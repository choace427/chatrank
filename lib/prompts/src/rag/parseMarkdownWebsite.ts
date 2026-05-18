import { AbstractAI, ChatMessage } from '../interface'
import * as util from '../util'
import dedent from 'dedent';

export const parseMarkdownWebsite = async (args: {
  ai: AbstractAI,
  prompt: string,
  websiteMarkdown: string
}): Promise<string> => {
  const { ai, prompt, websiteMarkdown } = args
  const messages = [
    util.systemMsg(dedent`
      You will be given a website in markdown format as well as a prompt. Return all relevant snippets from the document
      as text separated by [...]
      Be sure to include any information that rates or evaluated options, brands, or products. It will be important for the user
      to understand how brands, products, and options are discussed on the website. When in doubt, include more.
      Strip any non human readable text such as code, urls, script tags, etc.
      DO NOT summarize or modify the human readable text besides omitting non human readable text and including surrounding text for context.
      If there are no relevant snippets, return an empty string.
     `),
    util.userMsg(`prompt: ${prompt}`),
    util.userMsg(`website: ${websiteMarkdown}`),
  ] as ChatMessage[]
  const response = await ai.getCompletion(messages)
  return response.content
}
