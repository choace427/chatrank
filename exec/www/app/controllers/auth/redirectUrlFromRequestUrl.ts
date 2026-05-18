export const redirectUrlFromRequestUrl = (
  requestUrl: string
): string => {
  const url = new URL(requestUrl);

  // get host + scheme
  const host = url.host
  if (!host) {
    throw new Error(`Unknown host: ${host}`);
  }
  // check if is localhost
  if (!['chatrank.ai', 'localhost:5550', 'localhost:5560'].includes(host)) {
    throw new Error(`Unknown host: ${host}`)
  }

  return `${url.protocol}//${url.host}/api/auth/google`
}
