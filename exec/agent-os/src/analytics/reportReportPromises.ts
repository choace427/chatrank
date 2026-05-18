import type { MeasurePromisesResult } from './measurePromises'
const errorEndpoint = 'https://hooks.slack.com/triggers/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'
const successEndpoint = 'https://hooks.slack.com/triggers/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'

export const reportReportPromises = async (
  result: MeasurePromisesResult,
  link: string,
  brand: string,
): Promise<void> => {
  if (result.total < 100) return
  console.log('timing', brand, result)
  if (result.status === 'error') {
    await fetch(errorEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        link,
        brand,
        error: result.error,
      }),
    })
  } else {
    const res = await fetch(successEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        link,
        timers: Object.entries(result.timers).map(([key, value]) => `${key}: ${value}`).join('\n'),
        brand,
        total: result.total.toString(),
      }),
    })
  }
}
