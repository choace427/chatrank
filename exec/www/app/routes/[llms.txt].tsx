// sitemap: ignore
import type { LoaderFunctionArgs } from "@remix-run/cloudflare";
import { loadServerContext } from '@chatrank/api'

export const loader = async ({ context, request }: LoaderFunctionArgs) => { 
  const ctx = await loadServerContext(context, request)
  const llmsTxtContent = await ctx.services.webappCache.getLlmTxt(ctx.env.config.ChatRankCompanyBrandId)
  return new Response(llmsTxtContent, {
    status: 200,
    headers: {
      "encoding": "UTF-8"
    }
  });
};
