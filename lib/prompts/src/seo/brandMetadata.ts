import { AbstractAI, ChatMessage, SearchAPI } from '../interface'
import * as util from '../util'
import dedent from 'dedent'
import { z } from 'zod'

const BrandMetadata = z.object({
  brandMetadata: z.object({
    isKnown: z.boolean(),
    didYouMean: z.string().optional().nullable(),
    locality: z.enum(['global', 'regional', 'local']),
    location: z.string().optional().nullable(),
    classification: z.enum(['product', 'event', 'organization', 'other']),
    verticals: z.array(z.string()).min(2),
    niches: z.array(z.string()),
    targetAudiences: z.array(z.string()),
    audienceIsolation: z.number().min(0).max(1),
    description: z.string(),
  }),
})
export type BrandMetadata = z.infer<typeof BrandMetadata>
const brandMetadataSchema = util.toSchema(BrandMetadata, 'brand_metadata')

export const summarizeLocalAndClassification = (metadata: BrandMetadata): string => {
  const { brandMetadata } = metadata
  if (brandMetadata.locality === 'global') return `a global ${brandMetadata.classification}`
  if (brandMetadata.locality === 'regional') return `a regional ${brandMetadata.classification} in ${brandMetadata.location}`
  if (brandMetadata.locality === 'local') return `a local ${brandMetadata.classification} in ${brandMetadata.location}`
  return 'a brand'
}

  /**
   * This function takes a brand name and uses a search engine to find relevant information about the brand.
   * The function will return a JSON object containing the following fields:
   * - isKnown: A boolean that indicates whether the brand is known. If you do not know the brand, respond with false.
   * - didYouMean: A string that indicates the brand that you think the user meant. If the brand is correct, respond with undefined.
   * - locality: The locality of the brand. This can be global, regional, or local.
   * - location: The location of the brand. This is only relevant if the locality is regional or local.
   * - classification: The classification of the brand. This can be product, event, organization, or other.
   * - verticals: A list of 2-5 verticals that the brand is in.
   * - niches: A list of niches that the brand is in. Aim to create > 3. Ideally ones that make the brand stand out. Ideally these niches are distinct from the vertical and target audience.
   * - targetAudiences: A list of target audiences that the brand is targeting.
   * - audienceIsolation: A number between 0 and 1 that represents the isolation of the brand's target audience. A higher number indicates that the brand is only relevant to their target audience and not generalized
   * - description: A description of the brand.
   * 
   * The function will use the search engine results to generate the JSON object. If the search engine results do not contain enough information to generate the JSON object, the function will use a best guess and fill in the missing information.
   * 
   * Examples of isKnown: Only say false if you don't know anything about the brand
   *   Google: true
   *   bllblblbl: false
   * 
   * Examples of didYouMean: Use undefined if you don't know or the brand is correct
   *   Google: undefined
   *   Gogle: Google
   *   Arcteryx: Arc'teryx
   *   LoveEvery: Lovevery
   *   bllblblbl: undefined
   * 
   * Examples of locality/location:
   *   Google: global/undefined
   *   Publix: regional/Florida
   *   TurboTax: regional/United States
   * 
   * Examples of classification:
   *   Google: organization
   *   Clínica Veterinaria Hospivet Sevilla: organization
   *   Samsung Bespoke AI: product
   *   Dyson V15 Detect: product
   *   Rock The Bells: event
   *   MacBook Pro: product
   * 
   * Examples of verticals: Verticals should be general categories. All must have two or more verticals.
   *   Google: Search, Software, Fortune 500
   *   Publix: Retail, Grocery
   *   TurboTax: Tax Software, Accounting
   * 
   * Examples of niches: Niches should highlight areas where the brand stands out or has a particularly strong footing. Generally these are unexpected based on the brand name or description.
   *   Apple Watch: Runners' apparel for tracking, Swimmers' apparel for tracking, Understated Fashion tech accessories
   *   Peleton: Corporate Wellness Programs
   *   Slack: Religious and Non-Profit Organizations
   *   Square: Farmers Markets, Food Trucks, Pop-up Stores
   *   Aeropay: Cannabis Payments Processing, Crypto Payments processing
   *   Blue Origin: Space Tourism
   * 
   * Examples of audienceIsolation:
   *   Google: 0.1 => Google is usable by everyone
   *   Tampax: 0.7 => Tampax has a very large audience (Menstrating Women), but is exclusively used by this audience, and is occasionally purchased by members outside of this group
   *   ezyVet: 1 => ezyVet is only used by veterinarians
   * 
   * Make sure to respond with valid fields even when you don't know the brand. Use a best guess, and do not respond with Unknown, null, or false.
   */
export const getBrandMetadata = async (brand: string, ai: AbstractAI, searchApi: SearchAPI): Promise<BrandMetadata> => {
  const searchResults = await searchApi.search({ query: `What is the brand or company ${brand}`, includeAnswer: 'advanced' })
  const messages = [
    util.systemMsg(dedent`
      The user will provide a brand name, an answer hint, as well as some search results, and you will respond with a JSON object containing the following fields:
      - isKnown: A boolean that indicates whether the brand is known. If you do not know the brand, respond with false.
      - didYouMean: A string that indicates the brand that you think the user meant. If the brand is correct, respond with undefined.
      - locality: The locality of the brand. This can be global, regional, or local.
      - location: The location of the brand. This is only relevant if the locality is regional or local.
      - classification: The classification of the brand. This can be product, event, organization, or other.
      - verticals: A list of 2-5 verticals that the brand is in.
      - niches: A list of niches that the brand is in. Aim to create > 3. Ideally ones that make the brand stand out. Ideally these niches are distinct from the vertical and target audience.
      - targetAudiences: A list of target audiences that the brand is targeting.
      - audienceIsolation: A number between 0 and 1 that represents the isolation of the brand's target audience. A higher number indicates that the brand is only relevant to their target audience and not generalized
      - description: A description of the brand.

      Example input: Tesla

      Example response (JSON):
      {
        "brandMetadata": {
          "isKnown": true,
          "didYouMean": undefined,
          "locality": "global",
          "location": undefined,
          "classification": "organization",
          "verticals": ["Automotive", "Electric Vehicles", "Auto Parts", "Consumer Electronics"],
          "niches": ["High Performance Electric Vehicles", "Electric Vehicle Charging"],
          "targetAudiences": ["Families", "Young Adults", "Professionals"],
          "audienceIsolation": 0.8,
          "description": "Tesla is a leading electric vehicle and auto parts company. They are known for their innovative technology and commitment to sustainability."
        }
      }

      Example input: Tesla Model 3

      Example response (JSON):
      {
        "brandMetadata": {
          "isKnown": true,
          "didYouMean": undefined,
          "locality": "global",
          "location": undefined,
          "classification": "product",
          "verticals": ["Automotive", "Electric Vehicles", "Auto Parts", "Consumer Electronics"],
          "niches": ["High Performance Electric Vehicles", "Minimalist Design"],
          "targetAudiences": ["Families", "Young Adults", "Professionals"],
          "audienceIsolation": 0.4,
          "description": "The Tesla Model 3 is a luxury electric vehicle that offers a range of features and performance. It is known for its sleek design and advanced technology."
        }
      }

      Example input: Tierra Mia Coffee

      Example response (JSON):
      {
        "brandMetadata": {
          "isKnown": true,
          "didYouMean": undefined,
          "locality": "local",
          "location": undefined,
          "classification": "organization",
          "verticals": ["Coffee", "Restaurants"],
          "niches": ["Ethnic Coffee", "Local Coffee", "Local Restaurants highlighting Indigenous People"],
          "targetAudiences": ["College Students", "Young Adults", "Young Latinos"],
          "audienceIsolation": 0.4,
          "description": "Tierra Mia Coffee is a specialty coffee shop that offers a unique coffee experience. They are known for their high-quality coffee and cozy atmosphere."
        }
      }

      Examples of isKnown: Only say false if you don't know anything about the brand
        Google: true
        bllblblbl: false

      Examples of didYouMean: Use undefined if you don't know or the brand is correct
        Google: undefined
        Gogle: Google
        Arcteryx: Arc'teryx
        LoveEvery: Lovevery
        bllblblbl: undefined

      Examples of locality/location:
        Google: global/undefined
        Publix: regional/Florida
        TurboTax: regional/United States
      
      Examples of classification:
        Google: organization
        Clínica Veterinaria Hospivet Sevilla: organization
        Samsung Bespoke AI: product
        Dyson V15 Detect: product
        Rock The Bells: event
        MacBook Pro: product

      Examples of verticals: Verticals should be general categories. All must have two or more verticals.
        Google: Search, Software, Fortune 500
        Publix: Retail, Grocery
        TurboTax: Tax Software, Accounting

      Examples of niches: Niches should highlight areas where the brand stands out or has a particularly strong footing. Generally these are unexpected based on the brand name or description.
        Apple Watch: Runners' apparel for tracking, Swimmers' apparel for tracking, Understated Fashion tech accessories
        Peleton: Corporate Wellness Programs
        Slack: Religious and Non-Profit Organizations
        Square: Farmers Markets, Food Trucks, Pop-up Stores
        Aeropay: Cannabis Payments Processing, Crypto Payments processing
        Blue Origin: Space Tourism
      
      Examples of audienceIsolation:
        Google: 0.1 => Google is usable by everyone
        Tampax: 0.7 => Tampax has a very large audience (Menstrating Women), but is exclusively used by this audience, and is occasionally purchased by members outside of this group
        ezyVet: 1 => ezyVet is only used by veterinarians

      Make sure to respond with valid fields even when you don't know the brand. Use a best guess, and do not respond with Unknown, null, or false.
     `),
    util.userMsg(`The brand is: ${brand}`),
    util.userMsg(`The recommended answer hint from the search engine is: ${searchResults.answer}`),
    util.userMsg(`The search results are:\n${searchResults.results?.map(item => `title:${item.title}\nurl:${item.url}\ncontent:\n${item.content}`)?.join('\n\n') ?? 'None'}`),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, brandMetadataSchema)
  return response.content
}
