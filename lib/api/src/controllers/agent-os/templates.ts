import { makeAuthHeader } from '@chatrank/interface/agent/auth'

export type FetchMarkdownParams = {
  agentOsUrl: string
  url: string
}

export const fetchMarkdown = async ({
  agentOsUrl,
  url
}: FetchMarkdownParams) => {
  const authHeader = await makeAuthHeader()
  return fetch(`${agentOsUrl}/util/template/markdown`, {
    method: 'POST',
    body: JSON.stringify({ url }),
    ...authHeader
  })
}
