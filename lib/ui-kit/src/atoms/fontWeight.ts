export type FontWeight = 'normal' | 'medium' | 'semibold' | 'bold'

export const fontWeight = (weight: FontWeight) => ({
  'normal': 'font-normal',
  'medium': 'font-medium',
  'semibold': 'font-semibold',
  'bold': 'font-bold',
})[weight]
