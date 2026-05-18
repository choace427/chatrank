import { makeAuthHeader } from '@chatrank/interface/agent/auth'

type TriggerRankingJobParams = {
  ids: string[]
  dates: string[]
  all: boolean
  agentOsUrl: string
  name: string
  note: string
  useNativeRag: boolean
}

export const triggerRankingJob = async ({
  agentOsUrl,
  ...postBody
}: TriggerRankingJobParams) => {
  console.log('triggerRankingJob', postBody, `${agentOsUrl}/jobs/rankings`)
  const authHeader = await makeAuthHeader()
  await fetch(`${agentOsUrl}/jobs/rankings`, {
    method: 'POST',
    body: JSON.stringify(postBody),
    ...authHeader
  })
}

export const retryJob = async (
  jobTaskIds: string[],
  agentOsUrl: string,
) => {
  const authHeader = await makeAuthHeader()
  await fetch(`${agentOsUrl}/jobs/retry`, {
    method: 'POST',
    body: JSON.stringify({
      jobTaskIds,
    }),
    ...authHeader
  })
}

export const triggerScrapeJob = async ({
  agentOsUrl,
  ...postBody
}: {
  agentOsUrl: string
  brandId: string
  rootUrl: string
}) => {
  const authHeader = await makeAuthHeader()
  const data = await fetch(`${agentOsUrl}/jobs/scraper`, {
    method: 'POST',
    body: JSON.stringify(postBody),
    ...authHeader
  })
  const res = await data.json()
  return res as {
    jobRunId: string
    workflowId: string
  }
}

export const triggerSearchVolumeJob = async ({
  agentOsUrl,
  ...postBody
}: {
  agentOsUrl: string
  ids: string[]
  force: boolean
}) => {
  const authHeader = await makeAuthHeader()
  await fetch(`${agentOsUrl}/jobs/search-volume`, {
    method: 'POST',
    body: JSON.stringify(postBody),
    ...authHeader
  })
}