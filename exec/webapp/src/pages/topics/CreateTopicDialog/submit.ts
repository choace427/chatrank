import type { Focus } from './focuses'

import { trpcApi } from '@/infra/trpc'

export type Result = Awaited<ReturnType<typeof trpcApi.topics.generateTopicPromptSuggestions.mutate>>

export const submit = async (
  brandId: string,
  data: Record<string, string>,
  focus: Focus
): Promise<Result> => {
  if (focus.id === 'custom') {
    return {
      topic: data['topic'] ?? '',
      prompts: (data['prompts']?.split('\n') ?? []).map(p => ({ prompt: p, description: '' })),
    }
  }

  const formattedFormData = []
  for (const field of focus.form) {
    if (field.id in data) {
      formattedFormData.push(field.toPrompt(data[field.id]))
    }
  }
  const result = await trpcApi.topics.generateTopicPromptSuggestions.mutate({
    brandId,
    focus: focus.id,
    formData: formattedFormData,
  })
  return result
}