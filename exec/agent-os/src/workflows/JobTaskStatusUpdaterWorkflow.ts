import { WorkflowEntrypoint, WorkflowEvent, WorkflowStep } from "cloudflare:workers"
import type { Env } from "~/context/env"
import { loadDependencies } from '~/context/dependencies'
import { CloudflareInfra } from '@chatrank/integrations'
import { SelectInfraJobTask } from "@chatrank/db"

type TaskWithCloudflareData = Omit<SelectInfraJobTask, 'workflowInstanceId' | 'workflowName'> & {
  workflowInstanceId: string
  workflowName: string
}

const JobConfig = {
  Stagger: 20,
}

export type JobTaskStatusUpdaterWorkflowParams = {
  jobTaskIds: string[]
}

export class JobTaskStatusUpdaterWorkflow extends WorkflowEntrypoint<Env, JobTaskStatusUpdaterWorkflowParams> {
  static async trigger(env: Env) {
    const { db } = loadDependencies(env, 'noCache')
    const jobTasks = await db.db.infra.jobTasks.listAllByStatuses(['running', 'pending'])

    const staggered: string[][] = [[]]
    for (const jobTask of jobTasks) {
      if (staggered[staggered.length - 1].length >= JobConfig.Stagger) {
        staggered.push([])
      }

      staggered[staggered.length - 1].push(jobTask.id)
    }

    for (const jobTasks of staggered) {
      await env.JOB_TASK_STATUS_UPDATER.create({
        params: { jobTaskIds: jobTasks },
      }) 
    }
  }

  async run(event: WorkflowEvent<JobTaskStatusUpdaterWorkflowParams>, step: WorkflowStep) {
    const { jobTaskIds } = event.payload
    const dependencies = loadDependencies(this.env, 'noCache')
    const { db } = dependencies

    const jobTasks = await step.do('load job tasks', async () =>
      db.db.infra.jobTasks.loadByIds(jobTaskIds)
    )

    const tasksWithCloudflareData = jobTasks
      .filter((jobTask) => jobTask.workflowInstanceId && jobTask.workflowName) as TaskWithCloudflareData[]

    const cloudflare = new CloudflareInfra(this.env.CLOUDFLARE_API_KEY, '9aab61b3a73d5997756f13d871bfbebb')
    const statuses = await step.do('get workflow status', async () => {
      const statuses = await Promise.all(tasksWithCloudflareData.map(async (task) => {
        try {
          const status = await cloudflare.getWorkflowStatus(task.workflowName, task.workflowInstanceId)
          return {
            id: task.id,
            status: status.result?.status ?? 'notFound',
            errorMessage: status.result?.error?.message,
          }
        } catch (error) {
          console.error(`Error getting workflow status for ${task.id}: ${error}`)
          throw error
        }
      }))

      return statuses
    })

    await step.do('update job status', async () => {
      for (const { id, status, errorMessage } of statuses) {
        if (status !== 'completed' && status !== 'errored' && status !== 'complete' && status !== 'running' && status !== 'notFound') {
          throw new Error(`Unknown status: ${status} for id ${id}: ${errorMessage}`)
        }

        try {
          if (status === 'completed' || status === 'complete') {
            await db.db.infra.jobTasks.update(id, {
              status: 'completed',
              progress: 1,
            })
          } else if (status === 'errored') {
            await db.db.infra.jobTasks.update(id, {
              status: 'failed',
              progress: 1,
              statusMessage: errorMessage,
            })
          } else if (status === 'notFound') {
            await db.db.infra.jobTasks.update(id, {
              status: 'failed',
              progress: 1,
              statusMessage: 'Workflow not found',
            })
          }
        } catch (error) {
          console.error(`Error updating job task ${id}: ${error}`)
          continue
        }
      }
    })
  }
}