export const sources = ['product-launches', 'recent-blog-posts', 'competitors', 'main-offering'] as const
export type Source = typeof sources[number]

export type GeneratedTopic = {
  topic: string
  justification: string
  source: Source
  prompts: {
    prompt: string
    justification: string
  }[]
}

export type GeneratedTopics = GeneratedTopic[]
