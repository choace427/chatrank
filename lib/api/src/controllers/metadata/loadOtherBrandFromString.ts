
import { getOtherBrandBasicMetadata, type OtherBrandBasicMetadata } from '@chatrank/prompts'
import { AbstractAI } from '@chatrank/prompts'
import { getMetaFromUrl } from './getMetaFromUrl'
import { Tavily } from '@chatrank/integrations'

export type ExpandedOtherBrandMetadata = OtherBrandBasicMetadata & {
  title?: string | null
  icon?: string | null
}

export const loadOtherBrandMetadata = async (
  ai: AbstractAI,
  brandName: string,
  allowAmbiguous: boolean,
  referencePrompt?: string,
  search: boolean = false,
  tavily?: Tavily
) => {
  let additionalContext = ''
  if (tavily && search) {
    const searchResults = await tavily.search({
      query: `What is the url of the domain name, and a description of the brand ${brandName}, which is relevant to a query ${referencePrompt}?`,
      includeAnswer: 'basic',
    })
    additionalContext = `\n\nAdditional Context: Answer from search engine: ${searchResults.answer} and ${searchResults.results.map(r => r.title).join(', ')}`
  }
  const metadata = await getOtherBrandBasicMetadata({
    brandName,
    allowAmbiguous,
    ai,
    referencePrompt,
    additionalContext,
  })
  if (metadata.isUnknown) {
    return metadata
  }

  return {
    ...metadata,
    ...await getMetaFromUrl(metadata.url)
  }
}

