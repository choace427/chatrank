import type { GeneratedTopic, Source } from './interface'

export const parseTopics = (asString: string, source: Source): GeneratedTopic[] => {
  const topics = asString.split('\n\n').map((topic) => {
    const [topicNameLine, ...prompts] = topic.split('\n')
    const [topicName, topicJustification] = topicNameLine.split('||')
    return {
      topic: topicName.replace('TOPIC:', '').trim(),
      justification: topicJustification.trim(),
      source,
      prompts: prompts.map((promptLine) => {
        const [promptText, justification] = promptLine.split('||')
        return {
          prompt: promptText.trim(),
          justification: justification.trim(),
        }
      }),
    }
  })
  return topics
}