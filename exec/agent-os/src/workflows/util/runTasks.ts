import { WorkflowStep } from "cloudflare:workers"
import type { Logger } from 'pino'

export type Task = [string, () => Promise<void>]

export const runTasks = async (
  step: WorkflowStep,
  jitter: readonly [number, number],
  logger: Logger,
  onStep: (name: string, step: number, progress: number, total: number) => Promise<void>,
  tasks: Task[],
) => {
  const randomSleep = async (step: WorkflowStep) => {
    const gap = jitter[1] - jitter[0]
    const seconds =  Math.floor(Math.random() * gap) + jitter[0]
    await new Promise(resolve => setTimeout(resolve, seconds * 1000))
  }
  logger.info(`Running ${tasks.length} tasks`)
  for (let i = 0; i < tasks.length; i++) {
    const [name, task] = tasks[i]
    await randomSleep(step)
    const start = Date.now()
    logger.info(`Running ${name} (${i + 1}/${tasks.length})`)
    await step.do(name, async () => {
      try {
        await task()
      } catch (error) {
        logger.error(`Failed to run ${name}: ${error instanceof Error ? error.message : error}${error instanceof Error && error.stack ? `\nStack trace: ${error.stack}` : ''}`)
        console.error(error)
        logger.flush()
        throw error
      }
    })
    logger.info(`Finished ${name} in ${Math.floor((Date.now() - start) / 1000)}s (${i + 1}/${tasks.length})`)
    await onStep(name, i, (i + 1) / tasks.length, tasks.length)
  }
  logger.info(`Finished running ${tasks.length} tasks`)
  logger.flush()
}
