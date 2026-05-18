import { z } from 'zod'

export const MozSiteMetrics = z.object({
  page: z.string(),
  subdomain: z.string().nullable().optional(),
  root_domain: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  last_crawled: z.string().nullable().optional(),
  http_code: z.number().nullable().optional(),
  pages_to_page: z.number().nullable().optional(),
  nofollow_pages_to_page: z.number().nullable().optional(),
  redirect_pages_to_page: z.number().nullable().optional(),
  external_pages_to_page: z.number().nullable().optional(),
  external_nofollow_pages_to_page: z.number().nullable().optional(),
  external_redirect_pages_to_page: z.number().nullable().optional(),
  deleted_pages_to_page: z.number().nullable().optional(),
  root_domains_to_page: z.number().nullable().optional(),
  indirect_root_domains_to_page: z.number().nullable().optional(),
  deleted_root_domains_to_page: z.number().nullable().optional(),
  nofollow_root_domains_to_page: z.number().nullable().optional(),
  pages_to_subdomain: z.number().nullable().optional(),
  nofollow_pages_to_subdomain: z.number().nullable().optional(),
  redirect_pages_to_subdomain: z.number().nullable().optional(),
  external_pages_to_subdomain: z.number().nullable().optional(),
  external_nofollow_pages_to_subdomain: z.number().nullable().optional(),
  external_redirect_pages_to_subdomain: z.number().nullable().optional(),
  deleted_pages_to_subdomain: z.number().nullable().optional(),
  root_domains_to_subdomain: z.number().nullable().optional(),
  deleted_root_domains_to_subdomain: z.number().nullable().optional(),
  nofollow_root_domains_to_subdomain: z.number().nullable().optional(),
  pages_to_root_domain: z.number().nullable().optional(),
  nofollow_pages_to_root_domain: z.number().nullable().optional(),
  redirect_pages_to_root_domain: z.number().nullable().optional(),
  external_pages_to_root_domain: z.number().nullable().optional(),
  external_indirect_pages_to_root_domain: z.number().nullable().optional(),
  external_nofollow_pages_to_root_domain: z.number().nullable().optional(),
  external_redirect_pages_to_root_domain: z.number().nullable().optional(),
  deleted_pages_to_root_domain: z.number().nullable().optional(),
  root_domains_to_root_domain: z.number().nullable().optional(),
  indirect_root_domains_to_root_domain: z.number().nullable().optional(),
  deleted_root_domains_to_root_domain: z.number().nullable().optional(),
  nofollow_root_domains_to_root_domain: z.number().nullable().optional(),
  page_authority: z.number(),
  domain_authority: z.number(),
  link_propensity: z.number().nullable().optional(),
  spam_score: z.number().nullable().optional(),
  root_domains_from_page: z.number().nullable().optional(),
  nofollow_root_domains_from_page: z.number().nullable().optional(),
  pages_from_page: z.number().nullable().optional(),
  nofollow_pages_from_page: z.number().nullable().optional(),
  root_domains_from_root_domain: z.number().nullable().optional(),
  nofollow_root_domains_from_root_domain: z.number().nullable().optional(),
  pages_from_root_domain: z.number().nullable().optional(),
  nofollow_pages_from_root_domain: z.number().nullable().optional(),
  pages_crawled_from_root_domain: z.number().nullable().optional(),
})

export type MozSiteMetrics = z.infer<typeof MozSiteMetrics>

export const MozSiteMetricsResponse = z.object({
  id: z.string(),
  jsonrpc: z.string(),
  result: z.object({
    results_by_site: z.array(z.object({
      site_query: z.object({
        query: z.string().nullable(),
        scope: z.string().nullable(),
        original_site_query: z.object({
          query: z.string().nullable(),
          scope: z.string().nullable(),
        }),
        site_query_suggestion: z.string().nullable(),
      }),
      site_metrics: MozSiteMetrics,
    })),
    errors_by_site: z.array(z.any())
  })
})

export type MozSiteMetricsResponse = z.infer<typeof MozSiteMetricsResponse>