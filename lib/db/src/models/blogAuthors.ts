import { DatabaseConnection } from '../db'
import { desc, eq } from 'drizzle-orm';
import { blogAuthorsTable } from '../schema'
import type { InsertBlogAuthor } from '../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade: () => {
    // noop, not a user table
  },
  list() {
    return conn
      .select()
      .from(blogAuthorsTable)
      .orderBy(desc(blogAuthorsTable.created))
  },
  async load(id: string) {
    const rows = await conn
      .select()
      .from(blogAuthorsTable)
      .where(eq(blogAuthorsTable.id, id))
      .limit(1)

    if (rows.length !== 1) {
      throw new Error('Blog author not found')
    }

    return rows[0]
  },
  async createEmpty() {
    const rows = await conn
      .insert(blogAuthorsTable)
      .values({
        name: 'New Author',
      })
      .returning()

    if (rows.length !== 1) {
      throw new Error('Failed to create blog author')
    }

    return rows[0]
  },
  async update(id: string, data: Partial<InsertBlogAuthor>) {
    const rows = await conn
      .update(blogAuthorsTable)
      .set({
        ...data,
        updated: Date.now(),
      })
      .where(eq(blogAuthorsTable.id, id))
      .returning()

    if (rows.length !== 1) {
      throw new Error('Failed to update blog author')
    }

    return rows[0]
  }
})
