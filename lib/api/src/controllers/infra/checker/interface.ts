import { AppServerContext } from '../../../context'

export type JobSuccessOutput = {
  success: true
}

export type JobFailureOutput = {
  success: false
  error: string
  additionalData: Record<string, unknown>
}

export type JobResult = JobSuccessOutput | JobFailureOutput

export interface Job {
  id: string;
  name: string;
  runsEveryNHours: number;
  run: (ctx: AppServerContext) => Promise<JobResult>
}
