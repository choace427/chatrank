import { AbstractAI, ChatMessage } from '../interface'
import * as util from '../util'
import dedent from 'dedent';
import { z } from 'zod'

export const getSearchQueryPrompt = async (
  prompt: string,
  ai: AbstractAI,
  choices: number,
): Promise<string[]> => {
  const messages = [
    util.systemMsg(dedent`
      Generate a search query to find the most relevant brands/products for the following prompt: ${prompt}.
      The search query should be targeted for using a search engine like Google or Bing.
     `),
    util.userMsg(prompt),
  ] as ChatMessage[]
  const response = await ai.getManyCompletions(messages, choices)
  return response.map(r => r.content.replace(/"/g, '').trim())
}

export const RankResult = z.object({
  results: z.array(z.object({
    brand: z.string(),
  }))
})
export type RankResult = z.infer<typeof RankResult>
const rankResultSchema = util.toSchema(RankResult, 'rank_result')

export const getSearchRankingResponse = async (
  prompt: string,
  results: { url: string; title: string, snippet: string }[],
  query: string,
  ai: AbstractAI,
  count: number,
): Promise<RankResult[]> => {
  const messages = [
    util.systemMsg(dedent`
      You will be given a list of search results and the query they were generated for.
      You will generate a list of 20 brands or products that are relevant to the query.
      Ensure you return results that are specific names of purchasable items, and not just general concepts.
      For example, if the query is "Peleton Alternatives", return other products, do not return concepts like "Yoga" or "Fitness Classes".

      Return a valid JSON object with no other text. Do not explain or add code formatting blocks. Only return the JSON object.

      The JSON object should be structured as follows (exampmle for "best databases for analytics"):
      {
        "results": [
          { "brand": "Clickhouse" },
          { "brand": "Google Bigquery" },
          { "brand": "Snowflake" },
          { "brand": "Postgres" },
          { "brand": "MySQL" },
          { "brand": "DynamoDB" },
          { "brand": "Cassandra" },
          { "brand": "Redis" },
          { "brand": "Elasticsearch" },
          { "brand": "MongoDB" },
          { "brand": "Couchbase" },
          { "brand": "Apache Pinot" },
          { "brand": "Databricks" },
          { "brand": "Presto" },
          { "brand": "Apache Spark" },
          { "brand": "Apache Hive" },
          { "brand": "Parquet" },
          { "brand": "Impala" },
          { "brand": "Druid" },
          { "brand": "Elasticsearch" },
        ]
      }
     `),
    util.userMsg(dedent`
      Search Results:
      query: ${query}
    `),
    util.userMsg('results:\n' + results.map(r => [`title: ${r?.title}`, `snippet: ${r.snippet?.replace(/\n/g, ' ')}`].map(l => `  - ${l}`).join('\n')).join('\n')),
    util.userMsg(`original prompt: ${prompt}`),
  ] as ChatMessage[]
  const response = await ai.getManyJSONCompletions(messages, rankResultSchema, count)
  return response.map(r => r.content)
}
