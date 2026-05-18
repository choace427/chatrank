import type {
  AbstractAI,
  ChatMessage,
  JSONChatMessage,
  EmbeddingResults,
  CompletionSchema,
  SchemaReturn,
  WebSearchResponse,
} from '@chatrank/prompts'
import type { ZodType } from 'zod'

import { cacheFetchJSON, stubCache, type Cache } from '../util/cache'

type GeminiCompletion = {
  candidates: {
    content: {
      parts: {
        text: string
      }[]
      role: 'user' | 'model'
    }
    groundingMetadata?: {
      groundingChunks?: [
        {
          web?: {
            uri: string
            title: string
          }
        }
      ]
    }
  }[],
  modelVersion: string
}

export class Gemini implements AbstractAI {
  constructor(private apiKey: string, private cache: Cache) {}

  public asUncached(): AbstractAI {
    return new Gemini(this.apiKey, stubCache)
  }

  async getWebSearchCompletion(messages: ChatMessage[]): Promise<WebSearchResponse> {
    const { result: data } = await this.getRawCompletion([...messages, { role: 'system', content: 'Use web search and be sure to return grounding metadata' }], 1, {
      tools: [{
        google_search: {}
      }],
    })

    if (!data.candidates) {
      console.trace()
      console.log(data)
    }
    const candidate = data.candidates[0]
    return {
      content: candidate.content.parts[0].text,
      role: candidate.content.role === 'model' ? 'assistant' : 'user',
      citations: candidate.groundingMetadata?.groundingChunks?.map(chunk => ({
          url: chunk.web?.uri ?? '',
          title: chunk.web?.title ?? ''
        })).filter((citation) => citation.title && citation.url) ?? []
    }
  }

  async getEmbeddings(_messages: string[]): Promise<EmbeddingResults> {
    throw new Error('Not implemented')
  }

  private getResponseContent(data: GeminiCompletion): { content: string, role: ChatMessage['role'] }[] {
    if (!data.candidates) {
      console.trace()
      console.log(data)
    }
    return data.candidates.map(candidate => (
      { content: candidate.content.parts[0].text, role: candidate.content.role === 'model' ? 'assistant' : 'user' }
    ))
  }

  private stripJSONEncolsure(data: string): string {
    return data
      .replace(/^```json/g, '')
      .replace(/```\s*$/g, '')
  }

  private async getRawCompletion(
    messages: ChatMessage[],
    count: number,
    bodyParams?: Record<string, unknown>,
  ): Promise<ReturnType<typeof cacheFetchJSON<GeminiCompletion>>> {
    return cacheFetchJSON<GeminiCompletion>(
      this.cache,
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: messages.map(m => ({
            role: m.role === 'user' ? 'user' : 'model',
            parts: [{ text: m.content }],
          })),
          generationConfig: {
            candidateCount: count,
          },
          ...bodyParams,
        }),
      },
    )
  }

  async getCompletion(messages: ChatMessage[]): Promise<ChatMessage> {
    const { result: data } = await this.getRawCompletion(messages, 1)

    return this.getResponseContent(data)[0]
  }

  async getManyCompletions(messages: ChatMessage[], count: number): Promise<ChatMessage[]> {
    const { result: data } = await this.getRawCompletion(messages, count)
    return this.getResponseContent(data)
  }

  private async getJSONCompletionInner<T extends ZodType<any, any>>(
    messages: ChatMessage[],
    count: number,
    schema: CompletionSchema<T>,
    depth: number,
  ): Promise<JSONChatMessage<SchemaReturn<T>>[]> {
    if (depth > 3) {
      throw new Error('Failed to get JSON completion')
    }
    const { result } = await this.getRawCompletion(messages, count)
    const data = this.getResponseContent(result)

    const allResults = []
    for (const item of data) {
      const parsed = JSON.parse(this.stripJSONEncolsure(item.content))
      const validated = schema.zod.safeParse(parsed)
      if (validated.success) {
        allResults.push(validated.data)
      } else {
        const innerMessages: ChatMessage[] = [
          ...messages,
          { role: 'system', content: item.content },
          { role: 'user', content: `that response didn't work, I got the following error from parsing the schema. \n ${JSON.stringify(validated.error)}\n\nPlease try again,` }
        ]
        const value = await this.getJSONCompletionInner(innerMessages, 1, schema, depth + 1)
        allResults.push(value[0].content)
      }
    }
    return allResults.map(c => ({ content: c, role: data[0].role }))
  }

  async getJSONCompletionInnerWithSchema<T extends ZodType<any, any>>(
    messages: ChatMessage[],
    schema: CompletionSchema<T>,
    count: number,
  ): Promise<JSONChatMessage<SchemaReturn<T>>[]> {
    const messagesWithSchema: ChatMessage[] = [
      { role: 'system', content: 'Please provide a JSON object that matches the following schema:' },
      { role: 'system', content: '```json\n' + JSON.stringify(schema.jsonSchema, null, 2) + '\n```' },
      ...messages,
    ]
    return this.getJSONCompletionInner(messagesWithSchema, count, schema, 0)
  }

  async getJSONCompletion<T extends ZodType<any, any>>(messages: ChatMessage[], schema: CompletionSchema<T>): Promise<JSONChatMessage<SchemaReturn<T>>> {
    return (await this.getJSONCompletionInnerWithSchema(messages, schema, 1))[0]
  }

  getManyJSONCompletions<T extends ZodType<any, any>>(
    messages: ChatMessage[],
    schema: CompletionSchema<T>,
    count: number,
  ): Promise<JSONChatMessage<SchemaReturn<T>>[]> {
    return this.getJSONCompletionInnerWithSchema(messages, schema, count)
  } 
}