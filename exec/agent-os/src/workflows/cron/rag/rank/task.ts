import { InsertPipelineRankRagResult, SelectAnalyticsPrompt, SelectBrand } from "@chatrank/db"
import { AbstractAI, rag } from "@chatrank/prompts"
import type { Dependencies } from "~/context/dependencies"

type GenerateRagRankingsTaskParams = {
  dependencies: Dependencies
  ai: AbstractAI
  prompt: SelectAnalyticsPrompt
  brand: SelectBrand
  date: string
  searchEngine: string
  model: string
  choices: number
}

export const generateRagRankingsTask = (params: GenerateRagRankingsTaskParams) => {
  return async () => {
    const { dependencies, prompt, searchEngine, date, brand, model, ai, choices } = params
    const { db: { db } } = dependencies

    // Clean previous runs to ensure we start fresh
    await db.pipeline.rankRagResults.cleanForRun(date, prompt.id, model)

    // Generate results
    const allResults: InsertPipelineRankRagResult[] = []

    // find all web queries for the prompt
    const webQueries = await db.pipeline.rankWebQueries.listByDateAndPromptId(date, prompt.id)

    for (const webQuery of webQueries) {
      // find the web result for the query
      const webResults = await db.pipeline.rankWebResults.listByDateAndWebQuery(date, searchEngine, [webQuery.id])

      // generate the rag result
      const start = Date.now()
      const resultsPayload = await rag.searchRanking.getSearchRankingResponse(
        prompt.prompt,
        webResults,
        webQuery.query,
        ai,
        choices,
      )
      const duration = Date.now() - start
      allResults.push(...resultsPayload.map(r => ({
        query: webQuery.query,
        webQueryId: webQuery.id,
        promptId: prompt.id,
        brandId: prompt.brandId,
        organizationId: brand.organizationId,
        model,
        searchEngine,
        ranking: {
          results: r.results.map(r => ({ brand: r.brand }))
        },
        date,
        duration,
      })))
    }

    // Store the results
    await db.pipeline.rankRagResults.createBatch(allResults)
  }
}