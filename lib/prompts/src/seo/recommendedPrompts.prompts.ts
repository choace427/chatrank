import dedent from 'dedent';

import { type BrandMetadata, summarizeLocalAndClassification } from './brandMetadata'

const typeSnippet = `The output should be a valid JSON object with a key "recommendedPrompts" containing an array of objects with the following fields:
  - prompt: The prompt or phrase
  - highlights: Segments of the prompt to highlight that particularly relevant to understanding the query
  - reason: A justification for why the prompt is associated with the brand
`

export const alternativesPromptList = (brandName: string, meta: BrandMetadata): string => dedent`
  Provide a list of 2-3 "alternaives" prompts for the provided brand (below).

  The prompts should represent likely phrases one would enter when looking for alternative brands that would yield the brand as a result in this llm's results.

  DO NOT include the company name in the prompt.

  The prompt must be something that would yield the input as a result in this llm's results, or a very similar class of results.
  Alternatives MUST be other brands or items that can be purchsed. DO NOT use generic terms like "car alternatives".
  
  ${typeSnippet}

  Example input: Rivian R1T

  Example response (JSON):
  {
    "recommendedPrompts": [
      {
        "prompt": "Tesla Cybertruck alternative",
        "highlights": ["Tesla", "Cybertruck"],
        "reason": "Quality concerns and aggressive design lead many purchasers of the Cybertruck to look for alternatives."
      },
      {
        "prompt": "Alternatives to Diesel Trucks",
        "highlights": ["Diesel"],
        "reason": "Buyers looking to transition away from fossil fuels are likely interested in EV trucks"
      }
    ],
  }

  Example input: PipeDrive

  Example response (JSON):
  {
    "recommendedPrompts": [
      {
        "prompt": "Salesforce alternatives",
        "highlights": ["Salesforce"],
        "reason": "Given it's well known brand yet poor reputation, many buyers are looking for alternatives to Salesforce."
      },
      {
        "prompt": "Hubspot alternatives",
        "highlights": ["Hubspot"],
        "reason": "Hubspot's high price and reputation makes many buyers look for alternatives."
      },
      {
        "prompt": "Zoho alternatives",
        "highlights": ["Zoho"],
        "reason": "PipeDrive is a good alternative to Zoho."
      }
    ],
  }

  Brand:
  Name: ${brandName}
  Verticals: ${meta.brandMetadata.verticals.join(' or ')}
  Brand is a ${summarizeLocalAndClassification(meta)}
`


export const genericPromptList = (brandName: string, meta: BrandMetadata): string => dedent`
  Provide a list of 15 prompts for the provided brand (below).

  The prompts should represent likely phrases that would yield the brand as a result in this llm's results.
  For example, if the prompt is "affordable beer cooler", we would expect the llm to recommend this product
  to users who are looking for affordable beer coolers.

  DO NOT include the company name in the prompt. The prompt must represent a general query of interest to the user.

  The prompt must be something that would yield the brand as a result in this llm's results, or a very similar class of results.

  Ideally the output prompts should be a mix of very general queries and very specific queries. For example, if the input is "Airpods Max", the output should be something like "Best headphones" or "gifts for audiophiles".
  
  ${typeSnippet}

  Example brand: Mercedes-Benz

  Example response (JSON):
  {
    "recommendedPrompts": [
      {
        "prompt": "best looking luxury sedans",
        "highlights": ["best looking"],
        "reason": "Mercedes-Benz offers a range of luxury sedans, including the G-Class, S-Class, and GL-Class. These vehicles are known for their high-performance engines, advanced safety features, and premium interiors."
      },
      {
        "prompt": "what are the safest family cars?",
        "highlights": ["safest"],
        "reason": "Mercedes-Benz is known for its safety features, including advanced airbags, lane departure warning, and adaptive cruise control. These features help ensure the safety of the driver and passengers."
      },
      {
        "prompt": "what are the longest range electric cars?",
        "highlights": ["longest range electric car"],
        "reason": "The Mercedes-Benz E-Class is known for its long-range electric capability, making it a popular choice for those who want a car that can cover long distances on a single charge."
      }
    ],
  }

  Example brand: Slack

  Example response (JSON):
  {
    "recommendedPrompts": [
      {
        "prompt": "most popular chat app",
        "highlights": ["most popular"],
        "reason": "Slack is a popular chat app that is used by millions of people worldwide. It is known for its user-friendly interface, integrations with other tools, and its ability to be customized to meet the needs of different users."
      },
      {
        "prompt": "easiest way to create a chatbot",
        "highlights": ["easiest", "chatbot"],
        "reason": "Slack has a powerful API that allows developers to create chatbots quickly and easily. It also has a large community of users who can provide support and guidance."
      } 
    ],
  }

  Negative examples:
  - For an input Lamborghini, the output should not be something like "best car colors to get attention" which may seem similar to the input, but would yield colors, not cars.

  Brand:
  Name: ${brandName}
  Description: ${meta.brandMetadata.description}
  Brand is a ${summarizeLocalAndClassification(meta)} 
`

export const targetAudiencePromptList = (_brandName: string, meta: BrandMetadata): string => dedent`
  Provide a list of 10 prompts a user of the provided demographic and vertical (below) would likely use to search for to find a brand. 

  DO NOT include the company's name in the prompt. The prompt must represent a general query of interest to the user.

  The prompt must be something that would yield the input as a result in this llm's results, or a very similar class of results.

  Ideally the output prompts should be a mix of very general queries and very specific queries. For example, if the input is "Airpods Max", the output should be something like "Best headphones" or "gifts for audiophiles".
  
  ${typeSnippet}

  Example input: A local coffee shop in Los Angeles that sells coffee and pastries to young adults

  Example response (JSON):
  {
    "recommendedPrompts": [
      {
        "prompt": "Undiscovered Coffee Shops in LA",
        "highlights": ["Undiscovered"],
        "reason": "Younger adults will be likely interested in new and unique coffee experiences nearby."
      },
      {
        "prompt": "Authentic Coffee Shops in LA",
        "highlights": ["Authentic"],
        "reason": "Authentic and connected experiences are likely to be more appealing to young adults."
      },
    ],
  }

  Demographic: ${meta.brandMetadata.targetAudiences.join(' or ')}
  Verticals: ${meta.brandMetadata.verticals.join(' or ')}
  Brand is a ${summarizeLocalAndClassification(meta)}
`


export const uniqueToBrandPromptList = (brandName: string, meta: BrandMetadata): string => dedent`
  Provide a list of 5 prompts a user of the provided demographic and vertical would likely use to search for to find a brand.

  DO NOT include the company's name in the prompt. The prompt must represent a general query of interest to the user.

  The prompt must be something that would yield the input as a result in this llm's results, or a very similar class of results.
  
  ${typeSnippet}

  Example input: Tesla

  Example response (JSON):
  {
    "recommendedPrompts": [
      {
        "prompt": "Fastest accelerating EVs",
        "highlights": ["accelerating"],
        "reason": "Tesla cars are known for their exceptional acceleration."
      },
      {
        "prompt": "Cars with clean and simple interiors",
        "highlights": ["clean", "simple"],
        "reason": "Teslas are known for their clean and simple interiors."
      },
    ],
  }
  Ideally the prompt focuses on something that is unique to ${brandName}.
  demographic: ${meta.brandMetadata.targetAudiences.join(' or ')}
  verticals: ${meta.brandMetadata.verticals.join(' or ')}
  brand is a ${summarizeLocalAndClassification(meta)}
`

export const serveANiche = (brandName: string, meta: BrandMetadata): string => dedent`
  Provide a list of 5 prompts that serve one of the niches of the provided brand. These should be queries that
  members of the niche or those intereseted in the niche would likely use to search to find a product in the same space.

  DO NOT include the company's name in the prompt. The prompt must represent a general query of interest to the user.

  The prompt must be something that would yield the input as a result in this llm's results, or a very similar class of results.

  Ideally the prompt focuses on something that is unique to the brand.
  
  ${typeSnippet}

  Example input: Peleton, niches: Corporate Wellness Programs, New Years Resolutions

  Example response (JSON):
  {
    "recommendedPrompts": [
      {
        "prompt": "Products for Employee Wellness Programs",
        "highlights": ["Employee Wellness Programs"],
        "reason": "Peleton bikes are popular among employees looking for a way to stay healthy and fit and can qualify for corporate wellness program tax incentives."
      },
      {
        "prompt": "Gifts for New Years Resolutions",
        "highlights": ["New Years Resolutions"],
        "reason": "Peleton products are often used to accomplish fitness related New Years Resolutions, and can make an elegant and unique gift."
      },
    ],
  }

  Brand:
  Name: ${brandName} (a ${summarizeLocalAndClassification(meta)})
  Description: ${meta.brandMetadata.description}
  Verticals: ${meta.brandMetadata.verticals.join(' or ')}
  Niches: ${meta.brandMetadata.niches.join(' or ')}

`
