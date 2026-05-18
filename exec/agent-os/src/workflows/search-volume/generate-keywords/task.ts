import { SelectBrand } from "@chatrank/db"
import { volume } from "@chatrank/prompts"
import type { Dependencies } from "~/context/dependencies"

type GenerateKeywordsTaskParams = {
  dependencies: Dependencies
  brand: SelectBrand
  force: boolean
}

export const generateKeywordsTask = (params: GenerateKeywordsTaskParams) => {
  return async () => {
    const { dependencies, brand, force } = params
    const { gptGeneralHigh, db: { db } } = dependencies

    // Clean previous runs to ensure we start fresh
    const hasPrevious = await db.pipeline.keywords.getByBrandId(brand.id)
    if (hasPrevious && !force) return
    if (force) {
      await db.pipeline.keywords.deleteByBrandId(brand.id)
    }

    const brandPrompts = await db.analytics.prompts.list({ brandId: brand.id, date: '' }, 100)

    // Generate keywords
    const keywords = await Promise.all(brandPrompts.map(p => volume.generateKeywords.generateKeywords(
      gptGeneralHigh,
      p.prompt,
    )))

    const output: { id: string, keyword: string, promptId: string, weight: number }[] = []
    for (let i = 0; i < keywords.length; i++) {
      const prompt = brandPrompts[i]
      const promptKeywords = keywords[i]
      for (const keyword of promptKeywords.keywords) {
        output.push({
          id: `${brand.id}-${prompt.id}-${keyword.keyword}`,
          keyword: keyword.keyword,
          promptId: prompt.id,
          weight: keyword.weight,
        })
      }
    }

    // Store the keywords
    await db.pipeline.keywords.create({
      organizationId: brand.organizationId,
      brandId: brand.id,
      keywords: output,
    })
  }
}