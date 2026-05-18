import type { Plan } from './plans'

export const getBrandLimit = (plan: Plan | null) => ({
  'inactive': 0,
  'core': 1,
  'plus': 5,
  'pro': 50,
})[plan ?? 'inactive']

export const getTopicLimit = (plan: Plan | null) => ({
  'inactive': 0,
  'core': 5,
  'plus': 20,
  'pro': 200,
})[plan ?? 'inactive']

