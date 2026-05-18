import type { LoadingPromptRankingReport } from '~/pages/reports/prompt-ranking/hooks/ReportAgentContext'
import { compareBrandName } from '~/util/compareBrandName'

type PromptRankings = NonNullable<LoadingPromptRankingReport['promptRankings']>
type PromptRecommendations = NonNullable<LoadingPromptRankingReport['recommendedPrompts']>
type PromptRelevanceScores = NonNullable<LoadingPromptRankingReport['promptRelevanceScores']>

const findFirstHighRankIndex = (rankable: { rank: number }[]): number => {
  let leastRankIndex = -1
  for (let i = 0; i < rankable.length; i++) {
    if (rankable[i].rank === 0) return i
    if (rankable[i].rank === -1) continue
    if (leastRankIndex === -1 || rankable[i].rank < rankable[leastRankIndex].rank) leastRankIndex = i
  }
  return leastRankIndex
}

type Highlight = {
  text: string
  highlighted: boolean
}

type PromptFormatting = {
  prompt: string
  highlights: Highlight[]
  rank: number
  promptRelevance: number
  reason: string
}

export const recommendedPromptsToHighlights = (
  promptRankings: PromptRankings,
  recommendations: PromptRecommendations,
  relevanceScores: PromptRelevanceScores,
  brandName: string,
): PromptFormatting[] => {
  const entries: PromptFormatting[] = recommendations.recommendedPrompts
    .filter((prompt) => promptRankings[prompt.prompt])
    // merge prompt data with recommendations
    .map((prompt) => ({
      ...prompt,
      ...promptRankings[prompt.prompt],
    }))
    // find rank of brand within list
    .map((promptRank) => {
      const rank = promptRank.recommendations.findIndex(r => compareBrandName(r.name, brandName))
      const match = rank === -1 ? null : promptRank.recommendations[rank]
      const rankingScore = (match?.score ?? 0)
      return ({
        ...promptRank,
        rankingScore,
        rank,
      })
    })
    // sort by rankingScore
    .sort((a, b) => b.rankingScore - a.rankingScore)
    .map((promptRank) => {
      const highlights: [number, number][] = []
      for (const highlight of promptRank.highlights) {
        const index = promptRank.prompt.toLocaleLowerCase().indexOf(highlight.toLocaleLowerCase())
        if (index === -1) continue
        highlights.push([
          index,
          index + highlight.length,
        ])
      }
      highlights.sort((a, b) => a[0] - b[0])
      const highlightedText: { text: string, highlighted: boolean }[] = []
      let lastEnd = 0
      for (const [start, end] of highlights) {
        highlightedText.push({
          text: promptRank.prompt.slice(lastEnd, start),
          highlighted: false,
        })
        highlightedText.push({
          text: promptRank.prompt.slice(start, end),
          highlighted: true,
        })
        lastEnd = end
      }
      highlightedText.push({
        text: promptRank.prompt.slice(lastEnd),
        highlighted: false,
      })
      
      return ({
        prompt: promptRank.prompt,
        rank: promptRank.rank,
        reason: promptRank.reason,
        highlights: highlightedText,
        promptRelevance: relevanceScores[promptRank.prompt].promptRelevance,
      })
    })

    const bestRank = findFirstHighRankIndex(entries)
    if (entries.length && bestRank > 0) {
      const first = entries[0]
      const best = entries[bestRank]
      return [best, first, ...entries.slice(1, bestRank), ...entries.slice(bestRank + 1)]
    }

    return entries
}