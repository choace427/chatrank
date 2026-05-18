import { SelectAnalyticsPrompt, SelectBrand, InsertPipelineRankWebResult, InsertPipelineRankRagResult } from "@chatrank/db"
import { rag } from "@chatrank/prompts"
import type { Dependencies } from "~/context/dependencies"
import type { AbstractAI } from "@chatrank/prompts"

type GenerateRagApiCallTaskParams = {
  dependencies: Dependencies
  prompt: SelectAnalyticsPrompt
  brand: SelectBrand
  date: string
  ai: AbstractAI
  model: string
  searchEngine: string
}

type ClearParams = {
  dependencies: Dependencies
  prompt: SelectAnalyticsPrompt
  date: string
}

export const cleanRagApiCallTask = (params: ClearParams) => {
  return async () => {
    const { dependencies, prompt, date } = params
    const { db: { db } } = dependencies

    // Clean previous runs to ensure we start fresh
    await db.pipeline.rankWebResults.cleanForRun(date, prompt.id)
    await db.pipeline.rankRagResults.cleanForRun(date, prompt.id)
  }
}

export const generateRagApiCallTask = (params: GenerateRagApiCallTaskParams) => {
  return async () => {
    const { dependencies, prompt, brand, date, ai, model, searchEngine } = params
    const { db: { db } } = dependencies
    const start = Date.now()

    // Generate search queries
    const searchQueries = await rag.simpleApiRag.getSimpleApiRagResponse(
      prompt.prompt,
      ai,
    )

    // store rag results
    await db.pipeline.rankRagResults.createBatch([{
      query: '',
      webQueryId: '',
      promptId: prompt.id,
      brandId: brand.id,
      organizationId: brand.organizationId,
      model,
      searchEngine,
      ranking: {
        results: searchQueries.brands,
      },
      date,
      duration: Date.now() - start
    }])

    // Store the citations
    await db.pipeline.rankWebResults.createBatch(searchQueries.citations.map(c => ({
      promptId: prompt.id,
      organizationId: brand.organizationId,
      brandId: brand.id,
      query: '',
      title: c.title,
      url: c.url,
      snippet: '',
      searchEngine,
      webQueryId: '',
      date,
      duration: Date.now() - start
    })))
  }
}
