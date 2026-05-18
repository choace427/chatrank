import type { Database } from '@chatrank/db'

interface SitemapEntry {
  loc: string
  lastmod: string
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'
  priority: number
}

export const getBlogSitemapEntries = async (db: Database, baseUrl: string): Promise<SitemapEntry[]> => {
  const blogs = await db.blogs.listForSitemap()
  
  return blogs.map(blog => ({
    loc: `${baseUrl}/${blog.format === 'blog' ? 'blog' : 'guides'}/${blog.slug}`,
    lastmod: new Date(blog.created).toISOString(),
    changefreq: 'monthly',
    priority: 0.8,
  }))
}
