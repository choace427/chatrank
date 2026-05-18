import { AbstractAI } from "@chatrank/prompts";
import type { InsertAnalyticsRankCitation } from "@chatrank/db";
import { util, rag } from "@chatrank/prompts"

type WebResult = {
  url: string
  title: string
  snippet: string
}

type ParseCitationsParams = {
  ai: AbstractAI,
  webSearchQuery: string,
  searchResult: WebResult,
  brandId: string,
  organizationId: string,
  promptId: string,
  date: string,
  prompt: string,
  brands: string[],
  searchEngine: string,
}

export const parseCitations = async (params: ParseCitationsParams): Promise<InsertAnalyticsRankCitation> => {
  const {
    ai,
    webSearchQuery,
    searchResult,
    brandId,
    organizationId,
    promptId,
    date,
    prompt,
    brands,
    searchEngine,
  } = params
  const embeddingsRaw = await ai.getEmbeddings([prompt, [searchResult.title, searchResult.snippet].join(': ')])
  const [promptVec, combinedContentVec] = embeddingsRaw.results.map(v => v[1])


  const [citations, metadata] = await Promise.all([
    rag.searchCitations.getSearchCitations(
      ai,
      prompt,
      searchResult,
      webSearchQuery,
      brands,
    ),
    rag.pageMetadata.getPageMetadata(
      ai,
      searchResult,
    ),
  ])

  return {
    title: searchResult.title,
    url: searchResult.url,
    origin: new URL(searchResult.url).origin,
    snippet: searchResult.snippet,
    promptContentCosineSimilarity: util.cosineSimilarity(promptVec, combinedContentVec), 
    brandId,
    organizationId,
    promptId,
    date,
    brands: { results: citations.brands },
    contentEmbedding: combinedContentVec,
    searchEngine,
    contentPlacement: metadata.placement,
    contentFormat: metadata.contentFormat,
    contentSourceType: metadata.contentSourceType,
  }
}
