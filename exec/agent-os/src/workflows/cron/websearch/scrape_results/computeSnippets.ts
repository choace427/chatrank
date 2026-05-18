import { rag, AbstractAI } from "@chatrank/prompts"

export const computeSnippets = async (params: {
  ai: AbstractAI,
  websiteMarkdown: string,
  prompt: string,
}): Promise<string | null> => {
  const data = await rag.parseMarkdownWebsite.parseMarkdownWebsite(params)
  if (data.trim() === '') return null
  return data
}
