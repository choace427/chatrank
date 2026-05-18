import z from 'zod'

const WorkflowStatusSchema = z.object({
  success: z.boolean(),
  errors: z.array(z.any()).nullish(),
  messages: z.array(z.any()).nullish(),
  result: z.object({
    status: z.string().nullish(),
    params: z.record(z.any()).nullish(),
    trigger: z.object({
      source: z.string().nullish()
    }).nullish(),
    versionId: z.string().nullish(),
    queued: z.string().nullish(),
    start: z.string().nullish(),
    end: z.string().nullish(),
    success: z.boolean().nullish(),
    steps: z.array(z.object({
      name: z.string().nullish(),
      start: z.string().nullish(),
      end: z.string().nullish(),
      finished: z.boolean().optional().nullish(),
      type: z.string().nullish(),
      error: z.any().nullish(),
      attempts: z.array(z.object({
        start: z.string().nullish(),
        end: z.string().nullish(), 
        success: z.boolean().nullish(),
        error: z.any().nullish()
      })).optional().nullish(),
      config: z.object({
        retries: z.object({
          limit: z.number().nullish(),
          delay: z.number().nullish(),
          backoff: z.string().nullish()
        }).nullish(),
        timeout: z.string().nullish()
      }).optional().nullish(),
      output: z.any().nullish()
    })).nullish(),
    error: z.any().nullish()
  }).nullish()
})

export class CloudflareInfra {
  constructor(private readonly apiKey: string, private readonly accountId: string) {}

  async getWorkflowStatus(
    workflowName: string,
    instanceId: string,
  ) {
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${this.accountId}/workflows/${workflowName}/instances/${instanceId}`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
    })
    const data = await response.json()
    const parsed = WorkflowStatusSchema.safeParse(data)
    if (!parsed.success) {
      console.error(`Error getting workflow status for ${workflowName} ${instanceId}: ${parsed.error}`, {
        data,
        parsed,
      })
      throw new Error(`Error getting workflow status for ${workflowName} ${instanceId}: ${parsed.error}`)
    }

    return parsed.data
  }
}