#!/usr/bin/env -S deno run --allow-net --allow-env
import * as z from 'npm:zod'

const MozSiteMetricsResponse = z.object({
  id: z.string(),
  jsonrpc: z.string(),
  result: z.object({
    results_by_site: z.array(z.object({
      site_query: z.object({
        query: z.string(),
        scope: z.string(),
        original_site_query: z.object({
          query: z.string(),
          scope: z.string(),
        }),
        site_query_suggestion: z.string().nullable(),
      }),
      site_metrics: z.object({
        page: z.string(),
        subdomain: z.string(),
        root_domain: z.string(),
        title: z.string(),
        last_crawled: z.string(),
        http_code: z.number(),
        pages_to_page: z.number(),
        nofollow_pages_to_page: z.number(),
        redirect_pages_to_page: z.number(),
        external_pages_to_page: z.number(),
        external_nofollow_pages_to_page: z.number(),
        external_redirect_pages_to_page: z.number(),
        deleted_pages_to_page: z.number(),
        root_domains_to_page: z.number(),
        indirect_root_domains_to_page: z.number(),
        deleted_root_domains_to_page: z.number(),
        nofollow_root_domains_to_page: z.number(),
        pages_to_subdomain: z.number(),
        nofollow_pages_to_subdomain: z.number(),
        redirect_pages_to_subdomain: z.number(),
        external_pages_to_subdomain: z.number(),
        external_nofollow_pages_to_subdomain: z.number(),
        external_redirect_pages_to_subdomain: z.number(),
        deleted_pages_to_subdomain: z.number(),
        root_domains_to_subdomain: z.number(),
        deleted_root_domains_to_subdomain: z.number(),
        nofollow_root_domains_to_subdomain: z.number(),
        pages_to_root_domain: z.number(),
        nofollow_pages_to_root_domain: z.number(),
        redirect_pages_to_root_domain: z.number(),
        external_pages_to_root_domain: z.number(),
        external_indirect_pages_to_root_domain: z.number(),
        external_nofollow_pages_to_root_domain: z.number(),
        external_redirect_pages_to_root_domain: z.number(),
        deleted_pages_to_root_domain: z.number(),
        root_domains_to_root_domain: z.number(),
        indirect_root_domains_to_root_domain: z.number(),
        deleted_root_domains_to_root_domain: z.number(),
        nofollow_root_domains_to_root_domain: z.number(),
        page_authority: z.number(),
        domain_authority: z.number(),
        link_propensity: z.number(),
        spam_score: z.number(),
        root_domains_from_page: z.number(),
        nofollow_root_domains_from_page: z.number(),
        pages_from_page: z.number(),
        nofollow_pages_from_page: z.number(),
        root_domains_from_root_domain: z.number(),
        nofollow_root_domains_from_root_domain: z.number(),
        pages_from_root_domain: z.number(),
        nofollow_pages_from_root_domain: z.number(),
        pages_crawled_from_root_domain: z.number()
      }),
    })),
    errors_by_site: z.array(z.any())
  })
})

// v4 uiid
const makeUiid = () => {
  return crypto.randomUUID()
}

const getDomainAuthority = async (site: string) => {
  const data = await fetch('https://api.moz.com/jsonrpc', {
    method: 'POST',
    headers: {
      'x-moz-token': Deno.env.get('MOZ_API_KEY'),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: makeUiid(),
      method: 'data.site.metrics.fetch.multiple', 
      params: {
        data: {
          site_queries: [
            {
              query: site,
              scope: 'url',
            }
          ]
        }
      }
    })
  })
  const result = await data.json()
  const json = MozSiteMetricsResponse.parse(result)
  console.log(json)
}


const main = async () => {
  const maybeArgs = Deno.args[0]
  if (maybeArgs) {
    await getDomainAuthority(maybeArgs)
    return
  }
  while (true) {
    const userPrompt = prompt('Enter prompt: ')
    if (!userPrompt) {
      break
    }
    await getDomainAuthority(userPrompt)
  } 
}

main()