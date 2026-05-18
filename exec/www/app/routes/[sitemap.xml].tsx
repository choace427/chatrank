import manifest from '../codegen/sitemap-manifest.json'
import type { LoaderFunctionArgs } from '@remix-run/cloudflare';
import { loadServerContext } from '@chatrank/api';
import { getBlogSitemapEntries } from '~/util/sitemap/blogs';
import { redirect } from '@remix-run/cloudflare';

export const loader = async ({ context, request }: LoaderFunctionArgs) => {
  const ctx = await loadServerContext(context, request)
  if (request.url.startsWith('http://') && !request.url.startsWith('http://localhost')) {
    return redirect(request.url.replace('http://', 'https://'))
  }

  const entries = [
    ...manifest.urls,
    ...(await getBlogSitemapEntries(ctx.services.readDb, 'https://chatrank.ai')),
  ]
  
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${entries.map(entry => `
  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>
  `).join('')}
</urlset>`

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml',
      'Content-Length': String(sitemap.length),
    },
  })
}