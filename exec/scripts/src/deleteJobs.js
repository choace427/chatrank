const apiKey = process.env.API_KEY


const accountId = '9aab61b3a73d5997756f13d871bfbebb'

const errorCounts = new Map()

const getInstances = async (status) => {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/workflows/cron-data/instances?per_page=100&status=${status}`, {
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
  })
  const data = await response.json()
  return data.result
}

const setStatus = async (instanceId, status) => {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/workflows/cron-data/instances/${instanceId}/status`, {
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    method: 'PATCH',
    body: JSON.stringify({
      status,
    }),
  })
  const data = await response.json()
  return data
}

const terminateAllInStatuses = async (statuses) => {
  const instances = (await Promise.all(statuses.map(status => getInstances(status)))).flat()


  for (const instance of instances) {
    if (errorCounts.get(instance.id) > 5) {
      continue
    }
    const resp = await setStatus(instance.id, 'terminate')
    if (instance.id === undefined) {
      console.log('UNDEFINED INSTANCE', instance)
    }
    if (!resp.success) {
      errorCounts.set(instance.id, (errorCounts.get(instance.id) ?? 0) + 1)
      console.log(`Failed to terminate instance https://dash.cloudflare.com/${accountId}/workers/workflows/cron-data/instance/${instance.id}`)
      console.log(resp)
    }
    console.log(`Terminated https://dash.cloudflare.com/${accountId}/workers/workflows/cron-data/instance/${instance.id}`)
  }  
}

const main = async () => {
  while (true) {
    try {
      console.log('terminating jobs')
      await terminateAllInStatuses(['queued', 'running'])
      await new Promise(resolve => setTimeout(resolve, 1000))
    } catch (e) {
      console.log('Crashed, restarting')
      console.log(e)
      await new Promise(resolve => setTimeout(resolve, 2000))
    }

  }
}

main()

