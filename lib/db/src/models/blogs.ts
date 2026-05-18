import { DatabaseConnection } from '../db'
import { desc, eq, and, sql, cosineDistance } from 'drizzle-orm';
import { blogsTable } from '../schema'
import type { InsertBlog } from '../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade: () => {
    // noop, not a user table
  },
  list(opts: { showUnpublished?: boolean, format: 'blog' | 'guide' } = { format: 'blog' }) {
    return conn
      .select()
      .from(blogsTable)
      .where(and(
        opts.showUnpublished ? undefined : eq(blogsTable.status, 'published'),
        eq(blogsTable.format, opts.format)
      ))
      .orderBy(desc(blogsTable.created))
  },
  async listForSitemap() {
    return conn
      .select({
        slug: blogsTable.slug,
        created: blogsTable.created,
        format: blogsTable.format,
      })
      .from(blogsTable)
      .where(eq(blogsTable.status, 'published'))
      .orderBy(desc(blogsTable.created))
  },
  async load(id: string) {
    const rows = await conn
      .select()
      .from(blogsTable)
      .where(eq(blogsTable.id, id))
      .limit(1)

    if (rows.length !== 1) {
      throw new Error('Blog not found')
    }

    return rows[0]
  },
  async loadBySlug(slug: string, format: 'blog' | 'guide') {
    const rows = await conn
      .select()
      .from(blogsTable)
      .where(and(
        eq(blogsTable.slug, slug),
        eq(blogsTable.format, format)
      ))
      .limit(1)

    if (rows.length !== 1) {
      throw new Error('Blog not found')
    }

    return rows[0]
  },
  async loadByCategory(category: string, format: 'blog' | 'guide') {
    const rows = await conn
      .select()
      .from(blogsTable)
      .where(and(
        sql`${category} = ANY(${blogsTable.categories})`,
        eq(blogsTable.format, format)
      ))
    if(rows.length < 1) {
      throw new Error(`We couldn't find "${category}`)
    }

    return rows
  },
  async createEmpty() {
    const rows = await conn
      .insert(blogsTable)
      .values({
        title: 'New Blog Post',
        slug: `new-blog-post-${Math.random().toString(36).slice(2)}`,
      })
      .returning()

    if (rows.length !== 1) {
      throw new Error('Failed to create blog')
    }

    return rows[0]
  },
  async update(id: string, data: Partial<InsertBlog>) {
    const rows = await conn
      .update(blogsTable)
      .set({
        ...data,
        updated: Date.now(),
      })
      .where(eq(blogsTable.id, id))
      .returning()

    if (rows.length !== 1) {
      throw new Error('Failed to update blog')
    }

    return rows[0]
  },
  async listArticlesByTopCategories(opts: { showUnpublished?: boolean, format: 'blog' | 'guide' } = { format: 'blog' }) {
    // Using a raw SQL query to unnest categories and get top ones with example articles
    const result = await conn.execute(sql`
      WITH unnested AS (
        SELECT UNNEST(categories) as category, id, title, slug
        FROM blogs
        WHERE status = ${opts.showUnpublished ? sql`status` : sql`'published'`}
          AND format = ${opts.format}
      ),
      category_counts AS (
        SELECT 
          category,
          COUNT(*) as count,
          array_agg(id) as article_ids,
          array_agg(json_build_object('title', title, 'slug', slug)) as article_objects
        FROM unnested
        GROUP BY category
        HAVING COUNT(*) > 0
        ORDER BY count DESC
        LIMIT 10
      )
      SELECT 
        category,
        count,
        article_ids[1:3] as "exampleArticleIds",
        article_objects[1:3] as "exampleArticles"
      FROM category_counts
    `)
    
    return result.rows as {
      category: string
      count: number
      exampleArticleIds: string[]
      exampleArticles: { title: string, slug: string }[]
    }[]
  },
  async findSimilarContent(embedding: number[], opts: { showUnpublished?: boolean, format: 'blog' | 'guide' } = { format: 'blog' }, limit = 5) {
    // Set the search parameters for HNSW index
    await conn.execute(sql`SET hnsw.ef_search = 100`)
    
    const similarity = sql<number>`1 - (${cosineDistance(blogsTable.contentEmbedding, embedding)})`
    
    const results = await conn
      .select()
      .from(blogsTable)
      .where(and(
        opts.showUnpublished ? undefined : eq(blogsTable.status, 'published'),
        eq(blogsTable.format, opts.format)
      ))
      .orderBy(desc(similarity))
      .limit(limit)
    
    return results
  }
})
