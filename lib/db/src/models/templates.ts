import type { DatabaseConnection } from '../db'
import { eq, and, cosineDistance, sql, desc, arrayOverlaps } from 'drizzle-orm';
import { templatesTable, type InsertTemplate } from '../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade() {
    // not a user table
  },
  async loadById(id: string) {
    const [template] = await conn.select().from(templatesTable).where(eq(templatesTable.id, id))
    return template
  },
  async create(template: InsertTemplate) {
    const [newTemplate] = await conn.insert(templatesTable).values(template).returning()
    return newTemplate
  },
  async update(templateId: string, template: Partial<InsertTemplate>) {
    const [updatedTemplate] = await conn.update(templatesTable).set(template).where(eq(templatesTable.id, templateId)).returning()
    return updatedTemplate
  },
  async list() {
    return await conn.select().from(templatesTable)
  },
  async search(
    limit: number,
    offset: number,
    queryEmbedding?: number[],
    filters?: {
      contentFormats?: string[],
      contentPlacements?: string[],
      contentSourceTypes?: string[],
    }
  ) {
    const similarity = queryEmbedding ? sql<number>`1 - (${cosineDistance(templatesTable.contentEmbedding, queryEmbedding)})` : sql<number>`0`;
    const res = await conn.select({
      id: templatesTable.id,
      name: templatesTable.name,
      similarity,
      description: templatesTable.description,
      contentPlacements: templatesTable.contentPlacements,
      contentFormats: templatesTable.contentFormats,
      contentSourceTypes: templatesTable.contentSourceTypes,
      published: templatesTable.published,
      content: templatesTable.content
    })
      .from(templatesTable)
      .where(and(
        eq(templatesTable.published, true),
        ...(filters?.contentFormats && filters.contentFormats.length > 0 ? (
          [arrayOverlaps(templatesTable.contentFormats, filters.contentFormats)]
        ) : []),
        ...(filters?.contentPlacements && filters.contentPlacements.length > 0 ? (
          [arrayOverlaps(templatesTable.contentPlacements, filters.contentPlacements)]
        ) : []),
        ...(filters?.contentSourceTypes && filters.contentSourceTypes.length > 0 ? (
          [arrayOverlaps(templatesTable.contentSourceTypes, filters.contentSourceTypes)]
        ) : [])
      ))
      .orderBy(r => queryEmbedding ? [desc(r.similarity)] : [desc(templatesTable.id)])
      .limit(limit)
      .offset(offset)
    return res
  },
  async delete(id: string) {
    await conn.delete(templatesTable).where(eq(templatesTable.id, id))
  }
})
