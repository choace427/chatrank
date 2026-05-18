import type { SelectAnalyticsPrompt, SelectBrand } from "@chatrank/db"
import type { Dependencies } from "~/context/dependencies"

const uniq = (items: string[]) => [...new Set(items)]

type AddCitationAuthority = {
  dependencies: Dependencies
  prompt: SelectAnalyticsPrompt
  date: string
  slice: { base: number, value: number }
  isCurrent: boolean
}

export const generateAddCitationAuthorityTask = (params: AddCitationAuthority) => {
  return async () => {
    const { dependencies, prompt, date, isCurrent, slice } = params
    const { db: { db }, moz } = dependencies
    const { base, value } = slice

    if (!isCurrent) return

    // Query list of web results for the prompt
    const citations = await db.analytics.rankCitations.listByDateAndPromptId(date, prompt.id)
    const citationsToProcess = citations.filter((_, index) => (index % base) === value)

    const batchSize = 30
    for (let i = 0; i < citationsToProcess.length; i += batchSize) {
      const batch = citationsToProcess.slice(i, i + batchSize)
      const urls = uniq(batch.map(citation => citation.origin))
      const authorities = await moz.getSiteAuthorities(urls)
      for (const citation of batch) {
        const authority = authorities[citation.origin]
        if (!authority) {
          continue
        }
        await db.analytics.rankCitations.updateAuthority(citation.id, authority.domain_authority)
      }
    }
  }
}
