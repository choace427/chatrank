import type { ZodType } from 'zod';
import type {
  AbstractAI,
  CompletionOptions,
  ChatMessage,
  WebSearchResponse,
  JSONChatMessage,
  EmbeddingResults,
  CompletionSchema,
  SchemaReturn,
} from '@chatrank/prompts'

import { cacheFetchJSON, stubCache, type Cache } from '../util/cache'
import { RateLimits } from '../rate-limits/rate-limits'

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms))

type ModelConfig = {
  textCompletion: 'gpt-4.1' | 'gpt-4o-mini' | 'o4-mini' | 'o3',
  embeddings: 'text-embedding-3-small',
  jsonCompletion: 'gpt-4.1' | 'gpt-4o-mini' | 'o4-mini' | 'o3',
  webSearchModel: 'gpt-4o-search-preview' | 'gpt-4o-mini-search-preview'
}

type OpenAICompletion = {
  choices: {
    message: {
      content: string,
      role: ChatMessage['role']
      annotations?: {
        type: 'url_citation',
        url_citation: {
          end_index: number
          start_index: number
          title: string
          url: string
        }
      }[]
    }
  }[]
  error: undefined
} | { error: { message: string } }
type OpenAIEmbeddings = {
  data: { embedding: number[], index: number }[],
  error: undefined,
} | { error: { message: string } }

// Parse reset times from duration strings (e.g., "1s", "6m0s", "100ms")
const parseResetTime = (durationStr: string | null): number => {
  if (!durationStr) return 0
  let totalMilliseconds = 0
  const minutes = durationStr.match(/^(\d+)m$/)
  const seconds = durationStr.match(/^(\d+)s$/)
  const milliseconds = durationStr.match(/^(\d+)ms$/)
  
  if (minutes) totalMilliseconds += parseInt(minutes[1]) * 60 * 1000
  if (seconds) totalMilliseconds += parseInt(seconds[1]) * 1000
  if (milliseconds) totalMilliseconds += parseInt(milliseconds[1])
  
  return Date.now() + totalMilliseconds
}

export class OpenAI implements AbstractAI {
  constructor(private apiKey: string, private cache: Cache, private models: ModelConfig) {}

  private async respondToHeaders(headers: Record<string, string>) {
    const remainingRequests = Number(headers['x-ratelimit-remaining-requests'])
    const remainingTokens = Number(headers['x-ratelimit-remaining-tokens'])

    const requestsResetTime = parseResetTime(headers['x-ratelimit-reset-requests'])
    const tokensResetTime = parseResetTime(headers['x-ratelimit-reset-tokens'])

    // If either limit is exhausted, sleep until the later reset time
    if (remainingRequests === 0 || remainingTokens === 0) {
      const sleepUntil = Math.max(requestsResetTime, tokensResetTime)
      await RateLimits.setSleepUntil('openai', sleepUntil, this.cache)
      throw new Error(`Rate limit exceeded for OpenAI: ${sleepUntil - Date.now()}ms until reset. Remaining requests: ${remainingRequests}, remaining tokens: ${remainingTokens}`)
    }
  }

  public asUncached(): AbstractAI {
    return new OpenAI(this.apiKey, stubCache, this.models)
  }

  async getWebSearchCompletion(messages: ChatMessage[]): Promise<WebSearchResponse> {
    const { result: data, headers } = await cacheFetchJSON<OpenAICompletion>(
      this.cache,
      `https://api.openai.com/v1/chat/completions`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          "model": this.models.webSearchModel,
          "messages": messages,
        }),
      },
      { seed: '0' }
    ) 
    await this.respondToHeaders(headers)
    if (data.error) {
      throw new Error(data.error.message)
    }
    const choice = data.choices[0]
    return {
      content: choice.message.content,
      role: choice.message.role,
      citations: choice.message.annotations?.filter(a => a.type === 'url_citation').map(a => ({
        url: a.url_citation.url,
        title: a.url_citation.title
      })) ?? []
    }
  }

  async getEmbeddings(messages: string[], seed?: string): Promise<EmbeddingResults> {
    const { result: data, headers } = await cacheFetchJSON<OpenAIEmbeddings>(
      this.cache,
      `https://api.openai.com/v1/embeddings`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          "model": this.models.embeddings,
          "input": messages,
        }),
      },
      { seed: seed ?? '0' }
    )

    if (data.error) {
      throw new Error(data.error.message)
    }

    await this.respondToHeaders(headers)

    const len = data?.data?.length ?? 0

    if (len !== messages.length) {
      console.log(data)
      throw new Error(`Expected ${messages.length} embeddings, got ${len}`)
    }

    return { results: data.data.map((v, i) => [messages[i], v.embedding]) }
  }

  async getCompletion(messages: ChatMessage[], options?: CompletionOptions): Promise<ChatMessage> {
    const { result: data, headers } = await cacheFetchJSON<OpenAICompletion>(
      this.cache,
      `https://api.openai.com/v1/chat/completions`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          "model": this.models.textCompletion,
          "messages": messages,
          ...(options?.outputTokenLimit ? { "max_completion_tokens": options.outputTokenLimit } : {}),
        }),
      },
      { seed: '0' }
    )
    if (data.error) {
      throw new Error(data.error.message)
    }
    await this.respondToHeaders(headers)
    const message = data.choices[0].message
    return { content: message.content, role: message.role }
  }

  async getManyCompletions(messages: ChatMessage[], count: number, seed?: string): Promise<ChatMessage[]> {
    const { result: data, headers } = await cacheFetchJSON<OpenAICompletion>(
      this.cache,
      `https://api.openai.com/v1/chat/completions`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          "model": this.models.textCompletion,
          "messages": messages,
          "n": count,
        }),
      },
      { seed: seed ?? '0' }
    )
    if (data.error) {
      throw new Error(data.error.message)
    }
    await this.respondToHeaders(headers)
    return data.choices.map(choice => ({ content: choice.message.content, role: choice.message.role }))
  }


  private async getJSONCompletionInner<T extends ZodType<any, any>>(
    messages: ChatMessage[],
    schema: CompletionSchema<T>,
    retries: number,
    seed: string,
    count: number,
    force?: boolean,
    lastError?: any,
    lastErrorMessage?: string
  ): Promise<JSONChatMessage<SchemaReturn<T>>[]> {
    if (retries > 0) {
      const sleepTime = Math.pow(retries, 2) * 1000 * Math.random()
      await sleep(sleepTime)
    }
    if (retries > 3) {
      console.error('Failed to get JSON completion', lastErrorMessage, lastError)
      throw new Error(`Failed to get JSON completion ${lastErrorMessage}`)
    }
    const { result: data, headers } = await cacheFetchJSON<OpenAICompletion>(
      this.cache,
      `https://api.openai.com/v1/chat/completions`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          "model": this.models.jsonCompletion,
          "messages": messages,
          "n": count,
          "response_format": {
            "type": "json_schema",
            "json_schema": {
              "name": schema.name,
              "schema": schema.jsonSchema,
            },
          },
        }),
      },
      { seed, force },
    )

    if (data.error) {
      throw new Error(data.error.message)
    }
    await this.respondToHeaders(headers)
    const responses = data?.choices?.map(choice => choice?.message) ?? []
    if (responses.length !== count) {
      console.error('Failed to get JSON completion due to length', data)
      return this.getJSONCompletionInner(messages, schema, retries + 1, seed, count, true, data, 'Failed to get JSON completion due to length')
    }

    let deserializedMessages: any[]
    try {
      deserializedMessages = responses.map(message => JSON.parse(message.content))
    } catch (e) {
      console.error('Failed to parse JSON', e)
      return this.getJSONCompletionInner(messages, schema, retries + 1, seed, count, true, data, 'Failed to parse JSON')
    }

    const output: JSONChatMessage<SchemaReturn<T>>[] = []

    for (const deserialized of deserializedMessages) {
      const validated = schema.zod.safeParse(deserialized)
      if (validated.success) {
        output.push({ content: validated.data, role: deserialized.role })
        continue
      }

      // try to save it with a retry
      if (retries < 2) {
        console.error('Failed to get JSON completion: ', JSON.stringify(validated.error), validated.error, 'retrying')
        console.log(messages.map(message => message.content))
        const retried = await this.getJSONCompletionInner([
          ...messages,
          { role: 'system', content: JSON.stringify(deserialized) },
          { role: 'user', content: `that response didn't work, I got the following error from parsing the schema. \n ${JSON.stringify(validated.error)}\n\nPlease try again and ensure to only return JSON objects that match the schema.` }
        ], schema, retries + 1, `seed:${retries}`, 1)
        output.push(...retried)
        continue
      }

      throw new Error(`Failed to get JSON completion: ${JSON.stringify(validated.error)}`)
    }

    return output
  }

  async getJSONCompletion<T extends ZodType<any, any>>(
    messages: ChatMessage[],
    schema: CompletionSchema<T>,
    seed?: string
  ): Promise<JSONChatMessage<SchemaReturn<T>>> {
    const msg = await this.getJSONCompletionInner(messages, schema, 0, seed ?? '0', 1)
    return msg[0]
  }

  async getManyJSONCompletions<T extends ZodType<any, any>>(
    messages: ChatMessage[],
    schema: CompletionSchema<T>,
    count: number,
    seed?: string
  ): Promise<JSONChatMessage<SchemaReturn<T>>[]> {
    return this.getJSONCompletionInner(messages, schema, 0, seed ?? '00', count)
  }
}