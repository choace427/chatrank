import deburr from 'lodash/deburr'

// remove spaces and other common useless characters in brand names -
// eg Arc'teryx, The North Face, www, https, etc
const strip = (input: string) => {
  return deburr(input)
    .toLocaleLowerCase()
    .replace(/[\s\-\_\'\"\,\.\*\(\)\!\#\;\:]/g, '')
    .replace('the', '')
    .replace('www', '')
    .replace(/https?/, '')
}

export const compareBrandName = (a: string, b: string): boolean => {
  const [na, nb] = [a, b].map(s => strip(s))
  if (na === '' || nb === '') return false
  return na.includes(nb) || nb.includes(na)
}
