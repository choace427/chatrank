import { fetchUrlText, parseHtmlToMarkdown } from '@chatrank/scraper'

export const fetchAsMarkdown = async (url: string): Promise<string | null> => {
  const response = await fetchUrlText({ url })
  if (!response.ok) return null
  return parseHtmlToMarkdown(response.value.text)
}