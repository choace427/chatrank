export const createParams = (params: Record<string, string>) => {
  const output = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    output.set(key, value)
  }
  return output
}

export const mergeParams = (params: Record<string, string>) => {
  const output = new URLSearchParams(window.location.href)
  for (const [key, value] of Object.entries(params)) {
    output.append(key, value)
  }
  return output
}
