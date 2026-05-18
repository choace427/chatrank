import { t } from '../t'
import { z } from 'zod'
import { isAdmin } from '../../context/sessionUtil'
import { triggerScrapeJob } from '../../controllers/agent-os/jobs'
import { cleanUrl } from '@chatrank/util'

export const createJob = t.procedure
  .input(z.object({ brandId: z.string(), rootUrl: z.string() }))
  .mutation(async ({ input, ctx }) => {
    const { brandId, rootUrl } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    console.log('Creating job for brand', brandId, 'with root url', rootUrl)
    
    return triggerScrapeJob({
      agentOsUrl: ctx.env.config.AgentOsUrl,
      brandId,
      rootUrl: cleanUrl(rootUrl),
    })
  })

export const loadJob = t.procedure
  .input(z.object({
    brandId: z.string(),
    jobId: z.string(),
    pageNumber: z.number(),
  }))
  .query(async ({ ctx, input }) => {
    const { brandId, jobId, pageNumber } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    const tasks = await ctx.services.readDb.infra.jobTasks.listByJobRunId(jobId, 10, (pageNumber - 1) * 10)
    
    return {
      brandId,
      tasks,
      pageNumber,
    }
  })

export const listPages = t.procedure
  .input(z.object({
    brandId: z.string(),
    cursor: z.string().nullable().optional(),
  }))
  .query(async ({ ctx, input }) => {
    const { brandId, cursor } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    const pages = await ctx.services.readDb.scraper.pages.listByBrandId(brandId, 10, cursor)
    
    return {
      items: pages,
      cursor: pages[pages.length - 1]?.url || null,
    }
  })

export const loadPage = t.procedure
  .input(z.object({
    brandId: z.string(),
    pageId: z.string(),
  }))
  .query(async ({ ctx, input }) => {
    const { brandId, pageId } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    const page = await ctx.services.readDb.scraper.pages.loadByIds([pageId])
    if (!page || page.length === 0) {
      throw new Error('Page not found')
    }
    
    return {
      brandId,
      page: page[0],
    }
  })

export const loadValidations = t.procedure
  .input(z.object({
    brandId: z.string(),
    pageId: z.string(),
  }))
  .query(async ({ ctx, input }) => {
    const { brandId, pageId } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    const validations = await ctx.services.readDb.scraper.validations.getByPageId(pageId, brandId)
    return {
      brandId,
      validations,
    }
  })

export const listJobs = t.procedure
  .input(z.object({
    brandId: z.string(),
  }))
  .query(async ({ ctx, input }) => {
    const { brandId } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    const isAdminUser = isAdmin(ctx.auth.session)
    const jobs = await ctx.services.readDb.infra.jobTasks.listJobRunsByJobAndBrandIdMeta('site-scraper', brandId)
    const enforceLimits = {
      daily: isAdminUser ? 1_000 : 3,
      weekly: isAdminUser ? 1_000 : 10,
    }
    const jobsLastDay = jobs.filter(j => j.started >= Date.now() - 86400000)
    const jobsLastWeek = jobs.filter(j => j.started >= Date.now() - 604800000)
    const limits = {
      exceededDaily: jobsLastDay.length > enforceLimits.daily,
      exceededWeekly: jobsLastWeek.length > enforceLimits.weekly,
    }
    return { jobs, limits, brandId }
  });
