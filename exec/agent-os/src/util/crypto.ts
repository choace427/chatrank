export function stringToIntHash(str: string, lowerInclusive: number, upperExclusive: number) {
  let result = 0
  for (let i = 0; i < str.length; i++) {
    result = result + str.charCodeAt(i)
  }

  return (result % (upperExclusive - lowerInclusive)) + lowerInclusive
}