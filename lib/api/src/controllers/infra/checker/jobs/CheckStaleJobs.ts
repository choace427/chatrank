import {Job} from '../interface'

export const CheckStaleJobs: Job = {
  id: 'check-stale-jobs',
  name: 'Check Stale Jobs',
  runsEveryNHours: 1,
  run: async (ctx) => {
    console.log('Running CheckStaleJobs - handler')
    const staleJobs = await ctx.services.readDb.infra.jobTasks.listStaleJobs(20)
    if (staleJobs.length === 0) {
      return {
        success: true,
      }
    }
    return {
      success: false,
      error: `Found ${staleJobs.length} stale jobs`,
      additionalData: {
        staleJobs: staleJobs.map(j => ({
          id: j.id,
          name: j.name,
          status: j.status,
        })),
      },
    }
  }
}
