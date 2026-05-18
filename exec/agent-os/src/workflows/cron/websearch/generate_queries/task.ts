import { SelectAnalyticsPrompt, SelectBrand } from "@chatrank/db"
import { rag } from "@chatrank/prompts"
import type { Dependencies } from "~/context/dependencies"

type GenerateQueriesTaskParams = {
  dependencies: Dependencies
  prompt: SelectAnalyticsPrompt
  brand: SelectBrand
  choices: number
  date: string
}

export const generateQueriesTask = (params: GenerateQueriesTaskParams) => {
  return async () => {
    const { dependencies, prompt, brand, choices, date } = params
    const { gptGeneralHigh, db: { db } } = dependencies

    // Clean previous runs to ensure we start fresh
    await db.pipeline.rankWebQueries.cleanForRun(date, prompt.id)

    // Generate search queries
    const searchQueries = await rag.searchRanking.getSearchQueryPrompt(
      prompt.prompt,
      gptGeneralHigh,
      choices,
    )

    // Store the search queries
    await db.pipeline.rankWebQueries.createBatch(searchQueries.map(q => ({
      prompt: prompt.prompt,
      promptId: prompt.id,
      organizationId: brand.organizationId,
      brandId: brand.id,
      query: q,
      date: params.date,
    })))
  }
}