export const levels = [
  'highly-competitive',
  'competitive',
  'moderately-competitive',
  'accessible',
] as const

export type Level = (typeof levels)[number]

export const getLevel = (score: number): Level => {
  if (score > 0.75) return 'highly-competitive'
  if (score > 0.5) return 'competitive'
  if (score > 0.25) return 'moderately-competitive'
  return 'accessible'
}

export const uiConfig: Record<Level, {
  color: string
  stroke: string
  bgColor: string
  borderColor: string
  label: string
  description: string
}> = {
  'highly-competitive': {
    color: 'text-red-700',
    stroke: '#ef4444',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-700',
    label: 'Highly Competitive',
    description: 'This topic is dominated by established brands with strong visibility.',
  },
  'competitive': {
    color: 'text-orange-700',
    stroke: '#f97316',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-700',
    label: 'Competitive',
    description: 'The topic has significant competition but opportunities exist.',
  },
  'moderately-competitive': {
    color: 'text-yellow-700',
    stroke: '#eab308',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-700',
    label: 'Moderately Competitive',
    description: 'There is moderate competition with good opportunities for visibility.',
  },
  'accessible': {
    color: 'text-green-700',
    stroke: '#22c55e',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-700',
    label: 'Accessible',
    description: 'This topic has relatively low competition and is highly accessible.',
  },
}