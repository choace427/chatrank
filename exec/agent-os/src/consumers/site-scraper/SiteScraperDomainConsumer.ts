import { MessageBatch } from "@cloudflare/workers-types";
import type { Env } from "~/context/env"
import { z } from 'zod'
import { loadServerContext } from "@chatrank/api";
import { getScrapableList } from "../../tasks/scraper/configFiles/task"
import { SiteScraperPageConsumer } from "./SiteScraperPageConsumer";
import { calculateUpdateFrequenciesToRun } from "~/workflows/util/calculateUpdateFrequenciesToRun";
import { formatDate } from "@chatrank/util";
import * as scraper from '../../tasks/scraper'
import { loadDependencies } from "~/context/dependencies"

const SiteScraperDomainMessage = z.object({
  brandId: z.string(),
  jobRunId: z.string(),
})

const WebRequestMessage = z.object({
  rootUrl: z.string(),
  brandId: z.string(),
})

export class SiteScraperDomainConsumer {
  static async handle(batch: MessageBatch, env: Env) {
    const ctx = await loadServerContext({ cloudflare: { env } }, 'service-context')
    console.log('Starting StripeSyncConsumer.handle', batch.messages.length)
    const dependencies = loadDependencies(env)

    for (const message of batch.messages) {
      await new Promise(resolve => setTimeout(resolve, 100))
      const { brandId, jobRunId } = SiteScraperDomainMessage.parse(message.body)
      console.log('Processing message for domain scrape', brandId)
      const brand = await ctx.services.db.brands.loadById(brandId)
      if (!brand) {
        console.error('Brand not found', brandId)
        continue
      }

      if (!brand.domain) {
        console.error('Brand domain not found', brandId)
        continue
      }

      const scrapable = await getScrapableList(brand.domain, ctx.env.config.ScraperUserAgent)
  
      // const hasLLms = await hasLLMTxt(domain)
      await scraper.markOldPagesAsOld({
        dependencies,
        validUrls: scrapable.map(page => page.url),
        brand,
      })()
  
      await SiteScraperPageConsumer.triggerPageScrapes(env, {
        brandId,
        jobRunId,
        pages: scrapable.map(page => ({
          url: page.url,
          isBotScrapable: page.scrapable,
        }))
      })
    }
  }

  static async triggerFromWebRequest(env: Env, body: any) {
    const ctx = await loadServerContext({ cloudflare: { env } }, 'service-context')
    const { rootUrl, brandId } = WebRequestMessage.parse(body)
    const brand = await ctx.services.db.brands.loadById(brandId)
    if (!brand) {
      console.error('Brand not found', brandId)
      return
    }
    if (!brand.domain) {
      console.error('Brand domain not found', brandId)
      return
    }
    await SiteScraperDomainConsumer.triggerDomainScrape(env, rootUrl ?? brand.domain, brandId)
  }

  static async triggerDomainScrape(env: Env, domain: string, brandId: string) {
    const ctx = await loadServerContext({ cloudflare: { env } }, 'service-context')
    const jobRun = await ctx.services.db.infra.jobRuns.create({
      name: `Site Scraper Run for ${domain}`,
      jobType: 'site-scraper',
      triggeredBy: 'api',
      metadata: {
        brandId,
        url: domain,
      },
    })
    await env.QUEUE_PRODUCER__SITE_SCRAPER_SCRAPE_DOMAIN_REQUEST.send({
      brandId,
      jobRunId: jobRun.id,
    })
  }

  static async triggerAll(env: Env) {
    console.log('Starting StripeSyncConsumer.triggerAll')
    const ctx = await loadServerContext({ cloudflare: { env } }, 'service-context')
    const orgs = await ctx.services.db.organizations.listWithStripeCustomerId()
    const brands = await ctx.services.db.brands.listAllIdsByOrganizations(orgs.map(org => org.id))
    const updates = calculateUpdateFrequenciesToRun(formatDate(Date.now()))
    console.log('Found', brands.length, 'brands')
    for (const brandId of brands) {
      const brand = await ctx.services.db.brands.loadById(brandId)
      const entitlement = await ctx.services.db.organizationEntitlements.loadForOrganizationOrUpsert(brand.organizationId)
      if (!brand) {
        console.error('Brand not found', brandId)
        continue
      }
      if (!brand.domain) {
        console.error('Brand domain not found', brandId)
        continue
      }
      if (!entitlement.rankingPipelineUpdateFrequency) {
        console.error('Brand entitlement not found', brandId)
        continue
      }
      if (!updates.includes(entitlement.rankingPipelineUpdateFrequency)) {
        console.log('Brand entitlement update frequency not in updates', brandId, entitlement.rankingPipelineUpdateFrequency)
        continue
      }
      await SiteScraperDomainConsumer.triggerDomainScrape(env, brand.domain, brandId)
    }
    console.log('Finished StripeSyncConsumer.triggerAll')
  }
}