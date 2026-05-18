const thresholds = ['excellent', 'good', 'ok', 'poor'] as const
export type Threshold = (typeof thresholds)[number]

export const scoreToThreshold = (score: number): Threshold => {
  if (score > 0.8) return 'excellent'
  if (score > 0.5) return 'good'
  if (score > 0.3) return 'ok'
  return 'poor'
}

export const rankToThreshold = (rank: number): Threshold => {
  if (rank <= 3) return 'excellent'
  if (rank <= 5) return 'good'
  if (rank <= 10) return 'ok'
  return 'poor'
}

export const ordinalToString = (rank: number): string => {
  if (rank === 1) return '1st'
  if (rank === 2) return '2nd'
  if (rank === 3) return '3rd'
  return `${rank}th`
}