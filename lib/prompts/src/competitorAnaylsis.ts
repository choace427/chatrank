import { z }  from 'zod';
import type { AbstractAI, ChatMessage } from './interface'
import * as util from './util'
import { getBrandBase, type BrandBaseResponse } from './brand';
import dedent from 'dedent';
import { youreSkilledPreamble } from './common';

const TopCompetitors2 = z.object({
  competitors: z.array(z.object({
    name: z.string(),
    company: z.string(),
    strengths: z.array(z.string()),
    weaknesses: z.array(z.string()),
    relevance: z.number().gte(0).lt(1),
  })),
})

const topCompetitors2Schema = util.toSchema(TopCompetitors2, 'top_competitors2')

const TopCompetitors = z.object({
  competitors: z.array(z.object({
    name: z.string(),
    company: z.string(),
    url: z.string(),
    relevance: z.number().gte(0).lt(1),
  })),
})

type TopCompetitors = z.infer<typeof TopCompetitors>
type TopCompetitorResponse = (TopCompetitors['competitors'][number] & { id: string })
type TopCompetitorsResponse = Omit<TopCompetitors, 'competitors'> & {
  competitors: TopCompetitorResponse[]
}

const topCompetitorsSchema = util.toSchema(TopCompetitors, 'top_competitors')

type WhyProductBestForResponse = {
  whyBestFor: Record<string, string>
}

const PurchaseCriteria = z.object({
  criteria: z.array(z.object({
    title: z.string(),
    description: z.string(),
    importance: z.number().gte(0).lte(1),
    importantTo: z.array(z.string()),
  })),
})

const purchaseCriteriaSchema = util.toSchema(PurchaseCriteria, 'purchase_criteria')

type PurchaseCriteria = z.infer<typeof PurchaseCriteria>

type PurchaseCriteriaResponse = Omit<PurchaseCriteria, 'criteria'> & {
  criteria: PurchaseCriterionResponse[]
}

type PurchaseCriterionResponse = PurchaseCriteria['criteria'][number] & { id: string }

const CriterionBreakdown = z.object({
  rank: z.array(z.object({
    name: z.string(),
    comparison: z.string(),
  })),
  comparison: z.string(),
})

type CriterionBreakdown = z.infer<typeof CriterionBreakdown>

const criteronBreakdownSchema = util.toSchema(CriterionBreakdown, 'criterion_breakdown')

type RequestMetadata = {
  prompt: string
}

export type CompetitorAnalysisResponse = TopCompetitorsResponse &
  WhyProductBestForResponse &
  BrandBaseResponse &
  { purchaseCriteria: PurchaseCriteriaResponse } &
  { criteriaBreakdown: Record<string, CriterionBreakdown> } &
  { requestMetadata: RequestMetadata }

const getCriteriaBreakdown = async (criterion: PurchaseCriteria['criteria'][number], competitors: string[], product: string, ai: AbstractAI): Promise<CriterionBreakdown> => {
  const messages = [
    youreSkilledPreamble,
    util.systemMsg(dedent`
      You will be provided with a criterion that is used to assess products, services, or companies from the lense
      of the user/purchaser. You will be provided with a list of companies that are similar to the user/purchaser.
      You will also be provided with a reference product/service/company that will be used to compare the similar

      You will respond with a valid JSON object containing the following fields:
      - rank: the 3 top products/services/companies for the supplied criterion ordered from best to worst, can include the reference product/service/company
        - rank.name: The name of the product/service/company
        - rank.comparison: a description of why the provided company is a good option for the user/purchaser based on the criterion
      - comparison: a description of why the reference is a good option for the user/purchaser based on the criterion

      Example input: 
      - Criterion: Best for Runners
      - Description: Runners care a lot about the fit and performance of their shoes.
      - Similar: Yeezy Foam RNR, Nike Invincible, Adidas Predator, Hoka Clifton
      - Reference: Saucony Fastwich

      Example response (JSON):
      {
        "rank": [
          { name: "Saucony Fastwich", comparison: "Saucony Fastwich is the best option for runners because it is lightweight, breathable, and has an aggressive foot stance." },
          { name: "Hoka Clifton", comparison: "Hoka Clifton is best for runners looking for a bold look and a comfortable midsole." },
          { name: "Nike Invincible", comparison: "Nike Invincible is great for runners who are looking for an elevated heel and a comfortable midsole." }
        ], 
        "comparison": "Saucony Fastwich is the best option for runners because it is lightweight, breathable, and has an aggressive foot stance."
      }


    `),
    util.userMsg(dedent`
      - Criterion: ${criterion.title}
      - Description: ${criterion.description}
      - Similar: ${competitors.join(', ')}
      - Reference: ${product}
    `),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, criteronBreakdownSchema)
  return response.content
}

  const getPurchaseCriteria = async (companies: string[], ai: AbstractAI): Promise<PurchaseCriteriaResponse> => {
  const messages = [
    youreSkilledPreamble,
    util.systemMsg(dedent`
      The user will provide a list of company names, services, and/or products, and you will respond with a list
      of 6 decision criteria for each product/service.

      The criteria should be important factors that buyers of these products/services should consider when making a decision. Include
      any relevant information about cohorts when appropriate.

      The output should be a valid JSON object containing the following fields:
      - title: The title of the criteria
      - description: A description of the criteria
      - importance: A number between 0 and 1 that represents the importance of the criteria to the input product/service's users
      - importantTo: A list of cohorts that care about the criteria the most
      
      
      Example input: Mercedes-Benz, Tesla, BMW

      Example response (JSON):
      {
        "criteria": [
          {
            "title": "Performance",
            "description": "Buyers care about top speed, handling, and acceleration, as well as the overall feel and experience of driving."
            "importance": 0.8,
            "importantTo": ["30+ Male"]
          },
          {
            "title": "Design",
            "description": "Modern and sleek design is important to buyers for medium to high-end vehicles."
            "importance": 0.6,
            "importantTo": ["30+ Male"]
          },
          {
            "title": "Safety",
            "description": "Safety is important to buyers for all vehicles, especially for drivers with young children.",
            "importance": 0.9,
            "importantTo": ["New Parents", "50+ Male", "50+ Female"]
          }
        ],
      }

      Example input: Webflow, Wordpress, Wix

      Example response (JSON):
      {
        "criteria": [
          {
            "title": "Ease of Use",
            "description": "No-code tools are often used by non-developers, so ease of use is important to buyers.",
            "importance": 0.7,
            "importantTo": ["Designers", "Founders", "Agencies"]
          },
          {
            "title": "Integrations",
            "description": "Integrations with other tools are important to buyers for web-based tools.",
            "importance": 0.8,
            "importantTo": ["Agencies"]
          },
          {
            "title": "Extensibility",
            "description": "The ability to add functionality such as tracking, checkout, and payments is important for advanced users and developers.",
            "importance": 0.7,
            "importantTo": ["Developers", "Agencies"]
          },
          {
            "title": "Pricing",
            "description": "Small companies and startups often are more price-sensitive, so pricing is important to buyers.",
            "importance": 0.7,
            "importantTo": ["Startups", "Small Businesses", "Founders"]
          }
        ],
      }
     `),
    util.userMsg(`The companies are: ${companies.join(', ')}`),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, purchaseCriteriaSchema)
  return {
    ...response.content,
    criteria: response.content.criteria.map((c, i) => ({ ...c, id: i.toString() }))
  }
}

const getTopCompetitors = async (prompt: string, ai: AbstractAI): Promise<TopCompetitorsResponse> => {
  const messages = [
    youreSkilledPreamble,
    util.systemMsg(dedent`
      The user will provide you with a company name, service, or product, and you provide a list of the 10 largest competitors.

      You will respond with a valid JSON object containing the following fields: 
      - name: The name of the competitor
      - company: The company that owns the competitor or creates the product/service
      - url: The URL of the company's website
      - relevance: A number between 0 and 1 that represents the relevance of the competitor to the input product/service's users

      Example input: Google Docs

      Example response (JSON):
      {
        "competitors": [
          {
            "name": "Paper",
            "company": "Dropbox",
            "url": "https://dropbox.com",
            "relevance": 0.8
          },
          {
            "name" "Notion",
            "company": "Notion",
            "url": "https://notion.so",
            "relevance": 0.6
          }
        ]
      }
    `),
    util.userMsg(prompt),
  ] as ChatMessage[]
  const completion = await ai.getJSONCompletion(messages, topCompetitorsSchema)
  const result = completion.content
  return {
    ...result,
    competitors: result.competitors
      .sort((a, b) => b.relevance - a.relevance)
      .map((c, i): TopCompetitorResponse => ({
        id: i.toString(),
        ...c,
      }))
  }
}

const getProductBestFor = async (competitors: TopCompetitorsResponse, product: string, ai: AbstractAI): Promise<WhyProductBestForResponse> => {
  const prefixMessages = [
    youreSkilledPreamble,
    util.systemMsg(dedent`
      The user will provide you with a company name and product or service,
      and you will give one sentence for when this product would be best for their target user/customer.
      
      For example:
       - Nike is the best shoe brand for athletes that want to wear the same products as the biggest stars like Michael Jordan
       - Apple is best for people who want to stay connected with an easy to use and highly fashionable device

      Negative examples:
       - Apple is the largest phone and computer company in the world

      The output should be a single sentence.
     `),
  ] as ChatMessage[]

  const allResponses = await Promise.all(competitors.competitors.map(async (competitor) => {
    const messages = [
      ...prefixMessages,
      util.userMsg(`${competitor.name} (${competitor.company})`),
    ] as ChatMessage[]
    const response = (await ai.getCompletion(messages)).content
    return {
      id: competitor.id,
      response,
    }
  }))

  const output = { whyBestFor: {} } as WhyProductBestForResponse
  for (const response of allResponses) {
    output.whyBestFor[response.id] = response.response
  }

  return output
}


export const competitorAnalysis = async (prompt: string, ai: AbstractAI): Promise<CompetitorAnalysisResponse> => {
  const normalizedPrompt = prompt.toLocaleLowerCase().trim().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
  const [topCompetitors, brandBase] = await Promise.all([
    getTopCompetitors(normalizedPrompt, ai),
    getBrandBase(prompt, ai),
  ])

  const { colorTheme, brandOpinion } = brandBase

  const competitorsAsStrings = topCompetitors.competitors.map(c => `${c.name} (${c.company})`)
  const [productBestFor, purchaseCriteria] = await Promise.all([
    getProductBestFor(topCompetitors, normalizedPrompt, ai),
    getPurchaseCriteria(competitorsAsStrings, ai)
  ])

  const criteriaBreakdown = {} as Record<string, CriterionBreakdown>
  await Promise.all(purchaseCriteria.criteria.map(async criterion => {
    const breakdown = await getCriteriaBreakdown(criterion, competitorsAsStrings, normalizedPrompt, ai) 
    criteriaBreakdown[criterion.id] = breakdown
  }))


  return {
    requestMetadata: { prompt },
    colorTheme,
    purchaseCriteria,
    brandOpinion,
    criteriaBreakdown,
    ...topCompetitors,
    ...productBestFor,
  }
}


export const competitorAnalysis2 = async (prompt: string, ai: AbstractAI) => {
  const messages = [
    util.systemMsg(dedent`
      You’re a skilled competivie analyst.
      You have the ability to analyze a competitor’s strengths, weaknesses, opportunities, and weaknesses.
      The user will provide you with a company name, service, or product, and you provide a list of the top 10 competitors.

      You will respond with a valid JSON object containing the following fields: 
      - name: The name of the competitor
      - company: The company that owns the competitor or creates the product/service
      - strengths: A list of the competitor's strengths
      - weaknesses: A list of the competitor's weaknesses
      - relevance: A number between 0 and 1 that represents the relevance of the competitor to the input product/service's users

      Example input: Google Docs

      Example response (JSON):
      {
        "competitors": [
          {
            "name": "Paper",
            "company": "Dropbox",
            "strengths": ["WYSIWYG", "Collaboration", "Integrations"],
            "weaknesses": ["Mobile", "Organization", "Network"],
            "relevance": 0.8
          },
          {
            "name" "Notion",
            "company": "Notion",
            "strengths": ["WYSIWYG", "Collaboration", "Integration", "Organization", "Mobile"],
            "weaknesses": ["Network"],
            "relevance": 0.6
          }
        ]
      }
    `),
    util.userMsg(prompt),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, topCompetitors2Schema)
  return response.content
}