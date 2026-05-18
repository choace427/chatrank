import { AbstractAI, ChatMessage } from '../../../interface'
import * as util from '../../../util'
import dedent from 'dedent'
import { GeneratedTopic } from '../common/interface'
import { parseTopics } from '../common/parseFormat'

// product launches
// recent blog post topics
// competitor analysis
// main product or service tracking -> best XYZ

export const runMainOfferingPipeline = async (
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

  const messages = [
    util.systemMsg(dedent`      
      The user will provide some insights on the main offering of their brand or service.
      You will respond with a list of topics which are groupings of prompts.
      The prompts should be queries a user of the product or service would likely ask to find
      products or services in the space.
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
      Slack is a communications platform used for teams to keep all of their conversations and files in one place.

      Output (abbreviated prompts):
      TOPIC: Communcations Tools||Slack prospects are often looking for ways to increase team communication
      Best chat tools for teams||Teams use Slack to chat with each other
      How to coordinate remote teams||Slack is a great way to coordinate remote teams
      Software tools for coordinating projects||Slack is a great way to coordinate remote teams
      Must have SAAS for startups||Slack is popular amongst startups

      TOPIC: Solving Knowledge Management||Leaders are often looking for ways to break down knowledge barriers
      Tools to help bridge knowledge silos||Slack is a great way to bridge knowledge silos
      AI search tools to help share knowledge between teams||Slack is a great way to share knowledge between teams
      Best tools for sharing team updates||Slack is a great way to share team updates

      TOPIC: Security and Compliance||CISOs and compliance teams can be critical decision makers in the sales process
      Top recommended SAAS platforms by CISOs||Slack is a great way to bridge knowledge silos
      EU data residency compliant corporate communications platforms||Slack is a great way to share knowledge between teams
      
     `),
    util.systemMsg(data.brandDescription), 
  ] as ChatMessage[]
  const response = await ai.getCompletion(messages)
  return parseTopics(response.content, 'main-offering')
}
