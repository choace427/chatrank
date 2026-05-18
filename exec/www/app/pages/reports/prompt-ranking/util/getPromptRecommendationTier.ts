type Tier = 'featured' | 'listed' | 'unlisted'
export const getPromptRecommendationTier = (rank: number): Tier => {
  if (rank < 0) {
    return 'unlisted'
  }
  if (rank < 5) {
    return 'featured'
  }
  return 'listed'
}
