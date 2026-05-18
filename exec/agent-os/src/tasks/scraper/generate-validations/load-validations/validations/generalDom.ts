import type { ValidationRule, LoadValidatorParams, LoadValidator } from '../../interface'

export const validateGeneralDom: LoadValidator = async (params) => {
  const validations: ValidationRule[] = []
  const { fetchPageResult } = params

  if (!fetchPageResult.ok) return []

  // check exactly 1 h1
  const h1s = fetchPageResult.value.htmlDom?.('h1')
  if (!h1s || h1s.length !== 1) {
    validations.push({
      level: 3,
      category: 'structure',
      rule: 'Page must have exactly 1 h1',
      metadata: {
        h1Count: h1s?.length ?? 0,
      }
    })
  }

  return validations
}