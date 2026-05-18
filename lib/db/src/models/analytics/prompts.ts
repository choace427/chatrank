import type { DatabaseConnection, CascadeTable } from '../../db'
import { desc, eq, and, lt, sql, inArray, or, count } from 'drizzle-orm';
import { analyticsPromptsTable, rollupDailyPromptsTable, brandsTable, type InsertAnalyticsPrompt, type SelectAnalyticsPrompt } from '../../schema'
import { LazyArrayMap, Cursor } from '@chatrank/util';

export type ExtendedPrompt = SelectAnalyticsPrompt & { cursor: string, occurrencePercentage: number, averageRank: number, topic: string }

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'brand') {
      conn.delete(analyticsPromptsTable).where(inArray(analyticsPromptsTable.brandId, ids))
    }
  },
  async list(filter: { brandId: string, topic?: string, date: string }, limit: number = 20, cursor: string | null = null): Promise<ExtendedPrompt[]> {
    const cursorParts = Cursor.parse(cursor)
    const data = await conn
      .select({
        id: analyticsPromptsTable.id,
        prompt: analyticsPromptsTable.prompt,
        brandId: analyticsPromptsTable.brandId,
        topic: analyticsPromptsTable.category,
        category: analyticsPromptsTable.category,
        source: analyticsPromptsTable.source,
        occurrencePercentage: sql`COALESCE(NULLIF(${rollupDailyPromptsTable.occurrencePercentage}, 'NaN'), 0.0)::double precision`,
        averageRank: sql`COALESCE(${rollupDailyPromptsTable.averageRank}, 0.0)::double precision`,
        created: analyticsPromptsTable.created,
        updated: analyticsPromptsTable.updated,
      })
      .from(analyticsPromptsTable)
      .leftJoin(rollupDailyPromptsTable, and(
        eq(analyticsPromptsTable.id, rollupDailyPromptsTable.promptId),
        eq(rollupDailyPromptsTable.date, filter.date)
      ))
      .where(and(
        eq(analyticsPromptsTable.brandId, filter.brandId),
        ...(filter.topic ? [eq(analyticsPromptsTable.category, filter.topic)] : []),
        ...(cursorParts ? [or(
          lt(sql`COALESCE(NULLIF(${rollupDailyPromptsTable.occurrencePercentage}, 'NaN'), 0.0)`, Number(cursorParts[0])),
          and(
            eq(sql`COALESCE(NULLIF(${rollupDailyPromptsTable.occurrencePercentage}, 'NaN'), 0.0)`, Number(cursorParts[0])),
            lt(analyticsPromptsTable.id, cursorParts[1])
          )
        )] : [])
      ))
      .orderBy(c => [desc(c.occurrencePercentage), desc(c.id)])
      .limit(limit)
    return data.map(row => ({
      ...row,
      occurrencePercentage: parseFloat(row.occurrencePercentage as string) ?? 0,
      averageRank: parseFloat(row.averageRank as string) ?? 0,
      cursor: Cursor.make([`${row.occurrencePercentage}`, row.id])
    }))
  },
  async listTopics(filter: { brandId: string }) {
    const results = await conn
      .select({
        topic: analyticsPromptsTable.category,
        promptsCount: sql`count(${analyticsPromptsTable.id})`,
        prompts: sql`array_agg(${analyticsPromptsTable.prompt})`,
        count: count(analyticsPromptsTable.id),
      })
      .from(analyticsPromptsTable)
      .where(eq(analyticsPromptsTable.brandId, filter.brandId))
      .groupBy(c => [c.topic])
      .orderBy(c => desc(c.count))

    return results.map(result => ({
      topic: result.topic as string,
      promptsCount: parseInt(result.promptsCount as string),
      prompts: result.prompts as string[],
    }))
  },
  async listTopicWithPromptIds(filter: { brandId: string, topics?: string[], promptIds?: string[] }) {
    const results = await conn
      .select({
        id: analyticsPromptsTable.id,
        topic: analyticsPromptsTable.category,
      })
      .from(analyticsPromptsTable)
      .where(and(
        eq(analyticsPromptsTable.brandId, filter.brandId),
        ...(filter.topics ? [inArray(analyticsPromptsTable.category, filter.topics)] : []),
        ...(filter.promptIds ? [inArray(analyticsPromptsTable.id, filter.promptIds)] : []),
      ))

    const byTopic = new LazyArrayMap<string, string>()
    for (const result of results) {
      byTopic.push(result.topic, result.id)
    }
    return Array.from(byTopic.entries()).map(([topic, promptIds]) => ({
      topic,
      promptIds,
    }))
  },
  async listAllIds() {
    const data = await conn
      .select({ id: analyticsPromptsTable.id })
      .from(analyticsPromptsTable)
    return data.map(r => r.id)
  },
  async listAllIdByOrganizations(organizationIds: string[]) {
    if (organizationIds.length === 0) return []
    const data = await conn
      .select({ id: analyticsPromptsTable.id })
      .from(analyticsPromptsTable)
      .innerJoin(brandsTable, eq(analyticsPromptsTable.brandId, brandsTable.id))
      .where(inArray(brandsTable.organizationId, organizationIds))
    return data.map(r => r.id)
  },
  async listAllIdByBrandIds(brandIds: string[]) {
    if (brandIds.length === 0) return []
    const data = await conn
      .select({ id: analyticsPromptsTable.id })
      .from(analyticsPromptsTable)
      .where(inArray(analyticsPromptsTable.brandId, brandIds))
    return data.map(r => r.id)
  },
  async listAllIdsByTopic(topic: string, brandId: string) {
    const data = await conn
      .select({ id: analyticsPromptsTable.id })
      .from(analyticsPromptsTable)
      .where(and(
        eq(analyticsPromptsTable.category, topic),
        eq(analyticsPromptsTable.brandId, brandId),
      ))
    return data.map(result => result.id as string)
  },
  async update(id: string, prompt: Partial<InsertAnalyticsPrompt>) {
    await conn.update(analyticsPromptsTable).set(prompt).where(eq(analyticsPromptsTable.id, id))
  },
  async loadById(id: string) {
    const [prompt] = await conn.select().from(analyticsPromptsTable).where(eq(analyticsPromptsTable.id, id))
    return prompt
  },
  async loadByIds(ids: string[]) {
    const prompts = await conn.select().from(analyticsPromptsTable).where(inArray(analyticsPromptsTable.id, ids))
    return prompts
  },
  async create(prompt: InsertAnalyticsPrompt) {
    const [newPrompt] = await conn.insert(analyticsPromptsTable).values(prompt).returning()
    return newPrompt
  },
  async createBatch(prompts: InsertAnalyticsPrompt[]) {
    const newPrompts = await conn.insert(analyticsPromptsTable).values(prompts).returning()
    return newPrompts
  },
  async delete(id: string) {
    await conn.delete(analyticsPromptsTable).where(eq(analyticsPromptsTable.id, id))
  },
})
