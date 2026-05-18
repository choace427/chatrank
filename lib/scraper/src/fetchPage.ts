import { Dependencies } from "~/context/dependencies"
import { fetchUrlText, parseHtmlToMarkdown } from './parseAsMarkdown'
import { errors } from '@chatrank/interface'
import { ok } from '@chatrank/wrap'
import * as cheerio from 'cheerio'
import { extractTitle } from './fetchTitle'

export type FetchPageResult = errors.Scraper.ScraperWrapped<{
  markdown: string
  text: string
  title: string | null
  url: string
  response: Response
  markdownContentHash: string
  htmlDom: null | cheerio.CheerioAPI
  fetchDurationMs: number
}>

export const fetchPage = async (url: string, dependencies: Dependencies): Promise<FetchPageResult> => {
  const start = Date.now()
  const response = await fetchUrlText({
    url,
    userAgent: dependencies.config.ScraperUserAgent
  })
  const fetchDurationMs = Date.now() - start
  if (!response.ok) return response
  const rawText = response.value.text
  const markdown = await parseHtmlToMarkdown(rawText)
  const title = extractTitle(rawText)
  const markdownContentHash = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(title + markdown)
  )
  const markdownContentHashHex = Array.from(new Uint8Array(markdownContentHash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')

  let root = null
  try {
    root = cheerio.load(rawText)
  } catch (error) {
    console.error('Error parsing HTML', error)
  }

  return ok({
    markdown,
    text: rawText,
    title,
    url,
    response: response.value.response,
    markdownContentHash: markdownContentHashHex,
    htmlDom: root,
    fetchDurationMs
  })
}
