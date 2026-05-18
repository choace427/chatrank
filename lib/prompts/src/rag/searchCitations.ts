import { AbstractAI, ChatMessage } from '../interface'
import * as util from '../util'
import dedent from 'dedent';
import { z } from 'zod'

const CitationResults = z.object({
  brands: z.array(z.object({
    brand: z.string(),
    snippets: z.array(z.string()),
  })),
})

type CitationResults = z.infer<typeof CitationResults>
const citationResultsSchema = util.toSchema(CitationResults, 'citation_results')

type CitationsReturn = CitationResults & {
  url: string
  title: string
}

export const getSearchCitations = async (
  ai: AbstractAI,
  prompt: string,
  result: { url: string; title: string, snippet: string },
  query: string,
  brands: string[],
): Promise<CitationsReturn> => {
  const formatWebsite = dedent`
    webpage:
      title: ${result.title}
      snippet: ${result.snippet}
  `
  const messages = [
    util.systemMsg(dedent`
      You will be given a web page that is a result of a search result, and a list of brands.
      Your job is to find the subset of these brands that are either mentioned directly or referred to, as well as accompanying snippets from the result.
      Snippets are excerpts from the source article that highlight the information relevant to the brand in question. They should be
      exact copies from the text stripped of formatting, but with highlighting applied to relevant sections by surrounding text with "**".

      Return a valid JSON object with no other text. Do not explain or add code formatting blocks. Only return the JSON object.

      Notes on the JSON object:
      - snippets MUST match the snippet of the source text exactly with highlighting applied and markdown formatting removed and contain text relevant to the brand in question with only the highlighting added.
      - brands MUST be one of the brands in the top brands list, listed exactly as it appears in the brand list.
        The brand should attempt to match against snippets and articles even if the name is more or in a different format
        (eg "iPhone 16" can match against the brand "Apple", and "BYD" can match against "Build Your Dreams (BYD)")
      - Only return results for the top brands in the top brands list, and not other brands
      - Do not include a brand if the result is not relevant to it

      Here is an example:

      INPUT:
        Search Results:
        query: Best electric cars
        webpage:
          url: https://www.caranddriver.com/rankings/best-electric-cars
          title: Best Electric Cars
          snippet: The best electric cars for 2024 include the [Tesla Model 3](https://tesla.com), the BMW i3, and the Ford Mustang Mach-E. [...] In our testing we preferred the i3
        original prompt: Best Tesla Alternatives
        Top brands list:
        - Nio
        - Build Your Dreams (BYD)
        - Ford
        - BMW
        - Toyota
        - Tesla
        - Lucid

      OUTPUT:
      {
        "brands": [
          {
            "brand": "Tesla",
            "snippets": [
              "The best electric cars for 2024 include the **Tesla Model 3**, the BMW i3, and the Ford Mustang Mach-E."
            ]
          },
          {
            "brand": "Ford",
            "snippets": [
              "The best electric cars for 2024 include the Tesla Model 3, the BMW i3, and the **Ford Mustang Mach-E**."
            ]
          },
          {
            "brand": "BMW",
            "snippets": [
              "The best electric cars for 2024 include the Tesla Model 3, the **BMW i3**, and the Ford Mustang Mach-E.",
              "in our testing **we preferred the i3**"
            ]
          }
        ]
      }
     `),
    util.userMsg(dedent`
      Search Results:
      query: ${query}
    `),
    util.userMsg(formatWebsite),
    util.userMsg(`original prompt: ${prompt}`),
    util.userMsg(`Top brands list:\n${brands.map(b => `  - ${b}`).join('\n')}`),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, citationResultsSchema)

  return {
    ...response.content,
    url: result.url,
    title: result.title,
  }
}
