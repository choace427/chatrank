
import type { ZodType } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema'
import type { CompletionSchema, ChatMessage } from './interface'

export const userMsg = (prompt: string): ChatMessage => ({
  role: 'user',
  content: prompt,
})

export const systemMsg = (prompt: string): ChatMessage => ({
  role: 'system',
  content: prompt,
})

export const assistantMsg = (prompt: string): ChatMessage => ({
  role: 'assistant',
  content: prompt,
})

export function cosineSimilarity(vectorA: number[], vectorB: number[]): number {
  if (!Array.isArray(vectorA) || !Array.isArray(vectorB)) {
      throw new Error("Both inputs must be arrays");
  }
  if (vectorA.length !== vectorB.length) {
      throw new Error("Vectors must have the same length");
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < vectorA.length; i++) {
      dotProduct += vectorA[i] * vectorB[i];
      magnitudeA += vectorA[i] * vectorA[i];
      magnitudeB += vectorB[i] * vectorB[i];
  }

  magnitudeA = Math.sqrt(magnitudeA);
  magnitudeB = Math.sqrt(magnitudeB);

  if (magnitudeA === 0 || magnitudeB === 0) {
      return 0;
  }

  return dotProduct / (magnitudeA * magnitudeB);
}

export const toSchema = <T extends ZodType<any, any>>(
  zodSchema: T,
  name: string
): CompletionSchema<T> => ({
  zod: zodSchema,
  jsonSchema: zodToJsonSchema(zodSchema),
  name,
})
