import type { ZodType, z } from 'zod';
import type { zodToJsonSchema } from 'zod-to-json-schema'

export type CompletionSchema<T extends ZodType<any, any>> = {
  name: string
  zod: T
  jsonSchema: ReturnType<typeof zodToJsonSchema>
}

export type SchemaReturn<T extends ZodType<any, any>> = z.infer<T>

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant' | 'developer'
  content: string
}

export type WebSearchResponse = ChatMessage & {
  citations: {
    url: string
    title: string
  }[]
}

export type JSONChatMessage<T> = {
  role: 'system' | 'user' | 'assistant' | 'developer'
  content: T
}

export type EmbeddingResults = {
  results: [string, number[]][]
}

export type CompletionOptions = {
  outputTokenLimit?: number
}

export interface AbstractAI {
  getCompletion(messages: ChatMessage[], options?: CompletionOptions): Promise<ChatMessage>
  getManyCompletions(messages: ChatMessage[], count: number): Promise<ChatMessage[]>
  getJSONCompletion<T extends ZodType<any, any>>(messages: ChatMessage[], schema: CompletionSchema<T>): Promise<JSONChatMessage<SchemaReturn<T>>>
  getManyJSONCompletions<T extends ZodType<any, any>>(messages: ChatMessage[], schema: CompletionSchema<T>, count: number): Promise<JSONChatMessage<SchemaReturn<T>>[]>
  getEmbeddings(messages: string[]): Promise<EmbeddingResults>
  getWebSearchCompletion(messages: ChatMessage[]): Promise<WebSearchResponse>
  asUncached(): AbstractAI
}

export interface SearchAPIInterface {
  Search: {
    Request: {
      query: string
      searchDepth?: string
      topic?: string
      days?: number
      maxResults?: number
      includeImages?: boolean
      includeImageDescriptions?: boolean
      includeAnswer?: 'advanced' | 'basic' | false
      includeRawContent?: boolean
      includeDomains?: string[]
      excludeDomains?: string[]
    }
    Response: {
      answer: string
      query: string
      responseTime: number
      images: string[]
      results: {
        title: string
        url: string
        content: string
        rawContent: string
        score: number
        publishedDate?: string
      }[]
    }
  }
}


export interface SearchAPI {
  search(query: SearchAPIInterface['Search']['Request']): Promise<SearchAPIInterface['Search']['Response']>
}
