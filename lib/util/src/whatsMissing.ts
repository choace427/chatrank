export const whatsMissing = (input: Record<string, any>) => {
  const keys = Object.keys(input)
  return keys.filter(key => input[key] === undefined || input[key] === null)
}
