const ensureHttp = (input: string) => {
  if (!input.startsWith('http')) {
    return `https://${input}`
  }
  return input
}

const trimTrailingSlash = (input: string) => {
  if (input.endsWith('/')) {
    return input.slice(0, -1)
  }
  return input
}

const dropPath = (input: string) => {
  const url = new URL(input)
  return url.origin
}

const trim = (input: string) => input.trim()

const chain = (...fns: ((input: string) => string)[]) => (input: string) => fns.reduce((acc, fn) => fn(acc), input)

export const cleanUrl = chain(trim, ensureHttp, trimTrailingSlash)

export const cleanDomain = chain(trim, ensureHttp, trimTrailingSlash, dropPath)
