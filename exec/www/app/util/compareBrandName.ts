import deburr from 'lodash/deburr'

const strip = (input: string) => {
  return deburr(input)
    .toLocaleLowerCase()
    .replace(/[^0-9a-z]/g, '')
    .replace('the', '')
    .replace('www', '')
    .replace(/https?/, '')
}

export const compareBrandName = (a: string, b: string): boolean => {
  const [na, nb] = [a, b].map(s => strip(s))
  return na.includes(nb) || nb.includes(na)
}
