import { AbstractAI, ChatMessage } from '../../../interface'
import * as util from '../../../util'
import dedent from 'dedent'
import { GeneratedTopic } from '../common/interface'
import { parseTopics } from '../common/parseFormat'

// product launches
// recent blog post topics
// competitor analysis
// main product or service tracking -> best XYZ

export const runProductsLaunchesPipeline = async (
  ai: AbstractAI,
  data: {
    brandName: string
    brandDomain: string
    brandDescription: string
    brandClassification: string
    userPersonas: string
    verticals: string
  },
): Promise<GeneratedTopic[]> => {

  const launches = await ai.getWebSearchCompletion([
    {
      role: 'user',
      content: `What are some recent products, services, or events that ${data.brandName} (${data.brandDomain}) has released? Limit answer to at most 3. Only list notable ones the company would likely want to track in SEO. Briefly describe each`,
    }
  ])

  const messages = [
    util.systemMsg(dedent`
      The user will provide some insights on recent product launches from their brand.
      You will respond with a list of topics for each of the products, services, or events.
      A topic is a group of 5-10 prompts, which are questions that a user is likely to 
      ask about the product, service, or event. For the topic as well as for each prompt,
      include a justification for why it was selected as a prompt to track for the user.
      Avoid using the brand's name unless it is part of the product (eg avoid "Stripe Atlas" for Stripe's Atlas product, but "Slack" is ok as it is both the product name and company name)

      Be sure to write in a manner similar to how a real person would write a prompt.
      DO NOT include the brand name in prompts. They should be generic questions that will yield a ranked list of peers as a result.
      The response must have the format

      TOPIC:{{topic}}||{{justification}}
      {{prompt}}||{{justification}}
      {{prompt}}||{{justification}}

      TOPIC:{{topic}}||{{justification}}
      {{prompt}}||{{justification}}
      {{prompt}}||{{justification}}

      Example:

      Input:
      Stripe has the recent news:
      - Stripe Atlas launched - Atlas helps companies incorporate a C-Corp quickly
      - Stripe Issuing launched - Issuing helps companies issue credit cards to their customers
      - Stripe Sessions is occuring in June - Sessions is a conference for Stripe employees, shareholders, and users

      Output (abbreviated prompts):
      TOPIC: Atlas||Atlas launched in April
      How can I incorporate a C-Corp?||Users are looking for general information on C-Corp formation
      Cheapest way to setup company for startup?||Atlas is the cheapest way to setup a company for a startup
      Best tools for startups||Atlas can be critical for all startups forming companies

      TOPIC: Issuing||Issuing recently launched it's debit program
      How to create a card program for gig workers?||Users are looking for general information on credit card issuance
      Best tools for credit card issuance?||Issuing is a critical tool for credit card issuance

      TOPIC: Sessions||The sessions conference is coming soon
      Networking events for fintech||Sessions is a conference for Stripe employees, shareholders, and users
      Top events for fintech||Sessions is a conference for Stripe employees, shareholders, and users
      
     `),
    util.systemMsg(launches.content), 
  ] as ChatMessage[]
  const response = await ai.getCompletion(messages)
  return parseTopics(response.content, 'product-launches')
}
