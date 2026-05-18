import { SelectBrand } from "@chatrank/db"
import type { Dependencies } from "~/context/dependencies"


type EnsurePageExistsTaskParams = {
  dependencies: Dependencies
  url: string
  isBotScrapable: boolean
  brand: SelectBrand,
}

/**
 * Ensures a page exists in the database, creating it if necessary
 * 
 * @param params Parameters for ensuring the page exists
 * @param dependencies Application dependencies
 * @returns The page ID and whether it was newly created
 */
export function ensurePageExists(
  params: EnsurePageExistsTaskParams
): () => Promise<void> {
  return async () => {
    const { dependencies, url, isBotScrapable, brand } = params
    const { db } = dependencies
  
    // Try to find an existing page
    const existingPage = await db.db.scraper.pages.loadByUrl(url, brand.id)
  
    // If the page exists, update its scrapability if needed and return it
    if (existingPage) {
      // Update scrapability if it has changed
      if (existingPage.isScrapable !== isBotScrapable) {
        await db.db.scraper.pages.update(existingPage.id, { isScrapable: isBotScrapable, unscrapableRule: null })
      }
      // Mark page as in latest scan if it is not
      if (!existingPage.isInLatestScan) {
        await db.db.scraper.pages.update(existingPage.id, { isInLatestScan: true })
      }
      return
    }
  
    // Create a new page
    await db.db.scraper.pages.create({
      brandId: brand.id,
      organizationId: brand.organizationId,
      url,
      isScrapable: isBotScrapable,
      unscrapableRule: null,
      isInLatestScan: true,
    })
  
    return
  }
}
