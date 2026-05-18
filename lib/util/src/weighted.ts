export const weighted = (values: { value: number, weight: number }[]) => {
  let sum = 0
  let weightSum = 0

  for (const value of values) {
    sum += value.value * value.weight
    weightSum += value.weight
  }

  return sum / weightSum
}
