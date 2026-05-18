/**
 * Normalizes scores across multiple sets of items where each set shares a boundary element with the next set.
 * This creates a chain of normalization factors that propagate through all sets, allowing comparison
 * of any two items regardless of which set they came from.
 * 
 * The function works by:
 * 1. Starting with a base ratio of 1.0
 * 2. For each new set, calculating a new ratio based on how the first element relates to the last element of the previous set
 * 3. Applying this accumulated ratio to all scores in the current set
 * 4. Storing the last score for the next iteration
 * 
 * This approach is useful when you have overlapping sets (e.g., ABC, CDE, EFG) and want to establish
 * a relative scale between all items, even if they were measured in different contexts.
 * 
 * @param input - An array of arrays, where each inner array contains objects with a score property
 * @returns An array of normalized items with the original properties plus a ratio property and adjusted score
 * 
 * @example
 * // Normalize scores across overlapping keyword sets
 * const sets = [
 *   [{ keyword: 'A', score: 10 }, { keyword: 'B', score: 20 }, { keyword: 'C', score: 30 }],
 *   [{ keyword: 'C', score: 15 }, { keyword: 'D', score: 25 }, { keyword: 'E', score: 35 }]
 * ];
 * const normalized = normalizeDaisyChain(sets);
 * // Now all items can be compared directly by their normalized score
 */
export const normalizeDaisyChain = <T extends { score: number }>(input: T[][], scale?: boolean): (T & { ratio: number })[] => {
  let last = 1.0
  let max = 0
  let trailingRatio = 1.0
  const normalizedItems: Array<T & { ratio: number }> = []
  for (const items of input) {
    trailingRatio = (Math.max(0.1, items[0].score) / last) * trailingRatio
    const normalized = items.map(item => ({
      ...item,
      score: item.score * trailingRatio,
      ratio: trailingRatio,
    }))
  
    max = Math.max(max, ...normalized.map(i => i.score))
    last = Math.max(items[items.length - 1].score, 0.001)
    normalizedItems.push(...normalized)
  }
  
  normalizedItems.sort((a, b) => a.score - b.score)

  if (scale) {
    for (const item of normalizedItems) {
      item.score = (item.score / Math.max(max, 0.0001))
    }
  }

  return normalizedItems
}
