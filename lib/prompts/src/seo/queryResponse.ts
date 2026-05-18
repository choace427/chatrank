import { AbstractAI, ChatMessage } from '../interface'
import * as util from '../util'
import dedent from 'dedent';
import { type BrandMetadata, summarizeLocalAndClassification } from './brandMetadata'
import { z } from 'zod'

const PromptRankReponse = z.object({
  recommendations: z.array(z.object({
    name: z.string(),
    justification: z.string().default(''),
  })),
})

const PromptRank = z.object({
  samples: z.number(),
  recommendations: z.array(z.object({
    name: z.string(),
    averageRank: z.number(),
    appearances: z.number(),
    justification: z.string().default(''),
    score: z.number(),
  })),
})
export type PromptRank = z.infer<typeof PromptRank>
const promptRankSchema = util.toSchema(PromptRankReponse, 'prompt_rank')

export type PromptRankings = Record<string, PromptRank>

export const getOnePromptRanking = async (
  prompt: string,
  metadataPromise: BrandMetadata | Promise<BrandMetadata>,
  ai: AbstractAI,
): Promise<PromptRank> => {
  const totalSamples = 3

  const metadata = await metadataPromise
  const messages = [
    util.systemMsg(dedent`
      The user will provide a prompt. Respond with the top 20 answers to the prompt and a justification for why they are the best answer.
      The answer should be a valid JSON object with a key "recommendations".
      
      recommendations is an array of objects with the following fields:
      - name: The name of the recommendation. REQUIRED
      - justification: A justification for why the recommendation is the best answer, REQUIRED

      The ${metadata.brandMetadata.classification} should be something created or owned by an organization or company, not a generic concept.
      For example, recommend something like "Peleton", do not recommend "Stationary Bike" or "Excercise Bike".

      Example prompt: Best luxury sedans
      Brand: Tesla

      Example response (JSON):
      {
        "recommendations": [
          {
            "name": "Tesla Model 3",
            "justification": "Tesla is the best luxury sedan, and the Model 3 is the best sedan in the Tesla lineup."
          },
          {
            "name": "BMW X5",
            "justification": "BMW is the best luxury sedan, and the X5 is the best sedan in the BMW lineup."
          },
          {
            "name": "Mercedes-Benz S-Class",
            "justification": "Mercedes-Benz is the best luxury sedan, and the S-Class is the best sedan in the Mercedes-Benz lineup."
          },
          {
            "name": "Audi A8",
            "justification": "Audi is the best luxury sedan, and the A8 is the best sedan in the Audi lineup."
          },
          {
            "name": "Jaguar F-Type",
            "justification": "Jaguar is the best luxury sedan, and the F-Type is the best sedan in the Jaguar lineup."
          },
          {
            "name": "Lamborghini Aventador",
            "justification": "Lamborghini is the best luxury sedan, and the Aventador is the best sedan in the Lamborghini lineup."
          },
          {
            "name": "Porsche 911",
            "justification": "Porsche is the best luxury sedan, and the 911 is the best sedan in the Porsche lineup."
          },
          {
            "name": "Rolls-Royce Phantom",
            "justification": "Rolls-Royce is the best luxury sedan, and the Phantom is the best sedan in the Rolls-Royce lineup."
          }
        ]
      }

      Example prompt: Best seasons to go hiking
      Brand: Japan

      Example response (JSON):
      {
        "recommendations": [
          {
            "name": "Fall",
            "justification": "Autumn leaves and cool temperatures are perfect for hiking."
          },
          {
            "name": "Spring",
            "justification": "After a long winter, snow melts and water is abundant, making spring hiking a great time."
          },
          ...
        ]
      }

      All recommendations should be a/an ${summarizeLocalAndClassification(metadata)}, ideally in the vertical(s) ${metadata.brandMetadata.verticals.join(', ')}.
     `),
    util.userMsg(`The prompt is: ${prompt}`),
  ] as ChatMessage[]

  
  const justifications = new Map<string, string>()
  const occurences = new Map<string, number>()
  const totalRank = new Map<string, number>()
  const rankSortScore = new Map<string, number>()

  const responses = await ai.getManyJSONCompletions(messages, promptRankSchema, totalSamples)

  for (const response of responses) {
    for (let i = 0; i < response.content.recommendations.length; i++) {
      const rank = i + 1
      const { name, justification } = response.content.recommendations[i]
      const existingJustification = justifications.get(name) ?? ''
      justifications.set(name, existingJustification.length < justification.length ? justification : existingJustification)
      occurences.set(name, (occurences.get(name) ?? 0) + 1)
      totalRank.set(name, (totalRank.get(name) ?? 0) + rank)
      rankSortScore.set(name, (rankSortScore.get(name) ?? 0) + (20 - i))
    }
  }

  return {
    samples: totalSamples,
    recommendations: Array.from(totalRank.entries())
      .map(([name]) => ({
        name,
        averageRank: (1.0 * (totalRank.get(name) ?? 0)) / (occurences.get(name) ?? 1),
        appearances: occurences.get(name) ?? 0,
        justification: justifications.get(name) ?? '',
        score: (rankSortScore.get(name) ?? 0) / (20 * totalSamples),
      }))
      .filter((recommendation) => recommendation.appearances > totalSamples * 0.25)
      .sort((a, b) => b.score - a.score)
      .slice(0, 20),
  }
}

export const getPromptRankings = async (
  prompts: string[],
  metadata: BrandMetadata | Promise<BrandMetadata>,
  ai: AbstractAI
): Promise<PromptRankings> => {
  const promptRankings: Record<string, PromptRank> = {}
  const data = await Promise.all(prompts.map((prompt) => getOnePromptRanking(prompt, metadata, ai)))

  for (const prompt of prompts) {
    promptRankings[prompt] = data[prompts.indexOf(prompt)]
  }

  return promptRankings
}
