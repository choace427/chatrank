
import { AppServerContext } from '../../../context'
import { allJobs } from './allJobs'

const slackUrl = `https://hooks.slack.com/triggers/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`

const sendSlackMessage = async (name: string, error: string, additionalData: string) => {
  await fetch(slackUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      error,
      additionalData,
    }),
  })
}

export const run = async (ctx: AppServerContext) => {
  for (const job of allJobs) {
    console.log(`Running ${job.name} - handler`)
    try {
      const result = await job.run(ctx)
      if (!result.success) {
        await sendSlackMessage(job.name, result.error, JSON.stringify(result.additionalData))
      }
    } catch (e) {
      console.error(`Failed to run ${job.name} - handler`, e)
      await sendSlackMessage(job.name, `${e instanceof Error ? e.message : e}`, (e instanceof Error ? e.stack : '') ?? '')
    }
  }
}
