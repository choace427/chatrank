import { SelectBrand } from "@chatrank/db"
import type { Dependencies } from "~/context/dependencies"


type MarkOldPagesAsOldTaskParams = {
  dependencies: Dependencies
  validUrls: string[]
  brand: SelectBrand,
}

/**
 * Marks pages that are not in the latest scan as old
 * 
 * @param params Parameters for marking pages as old
 * @param dependencies Application dependencies
 */
export function markOldPagesAsOld(
  params: MarkOldPagesAsOldTaskParams
): () => Promise<void> {
  return async () => {
    const { dependencies, brand, validUrls } = params
    const { db } = dependencies
  
    // Try to find an existing page
    await db.db.scraper.pages.markNonMatchingAsOld(brand.id, validUrls)
  
    return
  }
}
