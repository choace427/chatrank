import { AbstractAI, ChatMessage } from '../../../interface'
import * as util from '../../../util'
import dedent from 'dedent'
import { GeneratedTopic } from '../common/interface'
import { parseTopics } from '../common/parseFormat'

// product launches
// recent blog post topics
// competitor analysis
// main product or service tracking -> best XYZ

export const runRecentBlogPostPipeline = async (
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

  const posts = await ai.getWebSearchCompletion([
    {
      role: 'user',
      content: `What are some themes from recent blog posts from ${data.brandName} (${data.brandDomain})? Limit answer to at most 3. Only list notable ones the company would likely want to track in SEO. Briefly describe each`,
    }
  ])

  const messages = [
    util.systemMsg(dedent`
      The user will provide some insights on recent blog posts from their brand.
      You will respond with a list of topics for each of the blog posts.
      A topic is a group of 5-10 prompts, which are questions that a user is likely to 
      ask about the blog post. For each prompt, include a justification
      for why it is a good prompt to track.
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
      WholeFoods has the following recent blog posts:
      - Best Organic food for the fourth - A few articles give inspiration and shopping lists for summer holiday meals
      - Employee Equity Program - WholeFoods is rolling out a new Equity Program to give equity to more employees, including managers at stores across the United States

      Output (abbreviated prompts):
      TOPIC: Equity Program / Employment||5 Recent blog posts highlight the equity program
      Best employers||Whole foods offers equity to employees, including managers
      Best jobs for career growth||Whole Foods offers equity to employees, including managers

      TOPIC: Equity Program / Shoppers and Investors||5 Recent blog posts highlight the equity program
      Ethical options for grocery shopping||Whole food's recent equity program is a good example of an ethical treatment of employees
      Highest employee retention Grocery||Whole Foods has strong employee retention rate in the grocery industry, notably due to their equity program

      TOPIC: Summer Meal Trends||5 Recent blog posts highlight the equity program
      Best summer meals||Summer is a great time to try new foods
      Fourth of July shopping list||Whole foods has a great list of summer holiday meals
      
     `),
    util.systemMsg(posts.content), 
  ] as ChatMessage[]
  const response = await ai.getCompletion(messages)
  return parseTopics(response.content, 'recent-blog-posts')
}
