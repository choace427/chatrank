// sitemap: ignore
import type { LoaderFunctionArgs } from "@remix-run/cloudflare";
import { loadServerContext } from '@chatrank/api'
import { cleanDomain } from "@chatrank/util";

export const loader = async ({ context, request }: LoaderFunctionArgs) => { 
  const ctx = await loadServerContext(context, request)
  // get domain from search params
  const url = new URL(request.url)
  const domain = url.searchParams.get('domain') 

  if (!domain) {
    return new Response(JSON.stringify({ error: 'No domain provided' }), {
      status: 400,
      headers: {
        "encoding": "UTF-8"
      }
    })
  }

  const brand = await ctx.services.readDb.brands.getByDomain(cleanDomain(domain))

  if (!brand) {
    return new Response(JSON.stringify({ error: 'Brand not found' }), {
      status: 404,
      headers: {
        "encoding": "UTF-8"
      }
    })
  }

  const llmsTxtContent = await ctx.services.webappCache.getLlmTxt(brand.id)
  return new Response(llmsTxtContent, {
    status: 200,
    headers: {
      "encoding": "UTF-8"
    }
  });
};
