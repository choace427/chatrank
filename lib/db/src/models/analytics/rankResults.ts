import type { DatabaseConnection, CascadeTable } from '../../db'
import { desc, eq, gte, lte, and, sql, avg, sum, inArray } from 'drizzle-orm';
import { analyticsRankResultsTable, type InsertAnalyticsRankResult } from '../../schema'
import { analyticsPromptsTable } from '../../schema'
import { LazyArrayMap } from '@chatrank/util';

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'brand') {
      conn.delete(analyticsRankResultsTable).where(inArray(analyticsRankResultsTable.brandId, ids))
    }
    if (tableDeleted === 'organization') {
      conn.delete(analyticsRankResultsTable).where(inArray(analyticsRankResultsTable.organizationId, ids))
    }
    if (tableDeleted === 'prompt') {
      conn.delete(analyticsRankResultsTable).where(inArray(analyticsRankResultsTable.promptId, ids))
    }
  },
  async listSnapshotDateForOrganization(filter: { organizationId: string }) {
    const data = await conn
      .select({
        date: analyticsRankResultsTable.date,
        brandId: analyticsRankResultsTable.brandId,
      })
      .from(analyticsRankResultsTable)
      .groupBy(c => [c.date, c.brandId])
      .where(eq(analyticsRankResultsTable.organizationId, filter.organizationId))
      .orderBy(desc(analyticsRankResultsTable.date))
    const byBrandId = new LazyArrayMap<string, string>()
    for (const row of data) {
      byBrandId.push(row.brandId, row.date)
    }
    return  Object.fromEntries(byBrandId)
  },
  list(filter: { brandId: string }) {
    return conn
      .select()
      .from(analyticsRankResultsTable)
      .where(eq(analyticsRankResultsTable.brandId, filter.brandId))
      .orderBy(desc(analyticsRankResultsTable.created))
  },
  async listByDateAndPromptId(date: string, promptId: string, filterSelfBrand = false) {
    return conn
      .select()
      .from(analyticsRankResultsTable)
      .where(and(
        eq(analyticsRankResultsTable.date, date),
        eq(analyticsRankResultsTable.promptId, promptId),
        ...(filterSelfBrand ? [eq(analyticsRankResultsTable.isSelfBrand, true)] : []),
      ))
      .orderBy(desc(analyticsRankResultsTable.created))
  },
  async create(rankResult: InsertAnalyticsRankResult) {
    const [newRankResult] = await conn.insert(analyticsRankResultsTable).values(rankResult).returning()
    return newRankResult
  },
  async createBatch(queries: InsertAnalyticsRankResult[]) {
    if (queries.length === 0) return []
    const newQueries = await conn.insert(analyticsRankResultsTable).values(queries).returning()
    return newQueries
  },
  async clearForRun(date: string, promptId: string) {
    await conn.delete(analyticsRankResultsTable).where(and(
      eq(analyticsRankResultsTable.date, date),
      eq(analyticsRankResultsTable.promptId, promptId),
    ))
  },

  /* Analytics */
  async getSelfStatSumsByDateAndModel(brandId: string, startDate: string, endDate: string, promptIds?: string[]) {
    const data = await conn
      .select({
        date: analyticsRankResultsTable.date,
        model: analyticsRankResultsTable.model,
        totalRank: sql`sum(${analyticsRankResultsTable.averageRank} * ${analyticsRankResultsTable.sampleSize} * ${analyticsRankResultsTable.occurrencePercentage})`,
        totalOccurences: sum(analyticsRankResultsTable.occurrences),
        occurrencePercentage: sql`sum(${analyticsRankResultsTable.occurrencePercentage} * ${analyticsRankResultsTable.sampleSize}) / sum(${analyticsRankResultsTable.sampleSize})`,
      })
      .from(analyticsRankResultsTable)
      .where(and(
        eq(analyticsRankResultsTable.brandId, brandId),
        gte(analyticsRankResultsTable.date, startDate),
        lte(analyticsRankResultsTable.date, endDate),
        eq(analyticsRankResultsTable.isSelfBrand, true),
        ...(promptIds ? [inArray(analyticsRankResultsTable.promptId, promptIds)] : []),
      ))
      .groupBy(
        analyticsRankResultsTable.date,
        analyticsRankResultsTable.model,
      )
    return data.map(row => {
      const totalRank = parseFloat(row.totalRank as string)
      const totalOccurences = parseFloat(row.totalOccurences as string)
      const occurrencePercentage = parseFloat(row.occurrencePercentage as string)
      return ({
        ...row,
        cohort: row.model,
        totalRank,
        totalOccurences,
        occurrencePercentage: occurrencePercentage === 0 ? 0 : occurrencePercentage,
        averageRank: totalOccurences === 0 ? 0 : ((totalRank + totalOccurences) / totalOccurences) + 1,
      })
    })
  },

  async getSelfStatSumsByDateAndTopic(brandId: string, startDate: string, endDate: string, promptIds?: string[]) {
    const data = await conn
      .select({
        date: analyticsRankResultsTable.date,
        topic: analyticsPromptsTable.category,
        totalRank: sql`sum(${analyticsRankResultsTable.averageRank} * ${analyticsRankResultsTable.sampleSize} * ${analyticsRankResultsTable.occurrencePercentage})`,
        totalOccurences: sum(analyticsRankResultsTable.occurrences),
      })
      .from(analyticsRankResultsTable)
      .innerJoin(analyticsPromptsTable, eq(analyticsPromptsTable.id, analyticsRankResultsTable.promptId))
      .where(and(
        ...(promptIds ? [inArray(analyticsRankResultsTable.promptId, promptIds)] : []),
        eq(analyticsRankResultsTable.brandId, brandId),
        gte(analyticsRankResultsTable.date, startDate),
        lte(analyticsRankResultsTable.date, endDate),
        eq(analyticsRankResultsTable.isSelfBrand, true),
      ))
      .groupBy(
        analyticsRankResultsTable.date,
        analyticsPromptsTable.category,
      )
    return data.map(row => {
      const totalRank = parseFloat(row.totalRank as string)
      const totalOccurences = parseFloat(row.totalOccurences as string)
      return ({
        date: row.date as string,
        topic: row.topic as string,
        cohort: row.topic,
        totalRank,
        totalOccurences,
        averageRank: totalOccurences === 0 ? 0 : ((totalRank + totalOccurences) / totalOccurences) + 1,
      })
    })
  },
  async getSelfStatSumsByDateAndPrompt(brandId: string, startDate: string, endDate: string, promptIds?: string[]) {
    const data = await conn
      .select({
        date: analyticsRankResultsTable.date,
        promptId: analyticsRankResultsTable.promptId,
        totalRank: sql`sum(${analyticsRankResultsTable.averageRank} * ${analyticsRankResultsTable.sampleSize} * ${analyticsRankResultsTable.occurrencePercentage})`,
        totalOccurences: sum(analyticsRankResultsTable.occurrences),
      })
      .from(analyticsRankResultsTable)
      .where(and(
        ...(promptIds ? [inArray(analyticsRankResultsTable.promptId, promptIds)] : []),
        eq(analyticsRankResultsTable.brandId, brandId),
        gte(analyticsRankResultsTable.date, startDate),
        lte(analyticsRankResultsTable.date, endDate),
        eq(analyticsRankResultsTable.isSelfBrand, true),
      ))
      .groupBy(
        analyticsRankResultsTable.date,
        analyticsRankResultsTable.promptId,
      )
    return data.map(row => {
      const totalRank = parseFloat(row.totalRank as string)
      const totalOccurences = parseFloat(row.totalOccurences as string)
      return ({
        date: row.date as string,
        promptId: row.promptId as string,
        cohort: row.promptId,
        totalRank,
        totalOccurences,
        averageRank: totalOccurences === 0 ? 0 : ((totalRank + totalOccurences) / totalOccurences) + 1,
      })
    })
  },
  async getSumSamples(brandId: string, topic: string, startDate: string, endDate: string) {
    const data = await conn
      .select({
        sum: sum(analyticsRankResultsTable.sampleSize),
      })
      .from(analyticsRankResultsTable)
      .innerJoin(analyticsPromptsTable, eq(analyticsPromptsTable.id, analyticsRankResultsTable.promptId))
      .where(and(
        eq(analyticsRankResultsTable.brandId, brandId),
        eq(analyticsPromptsTable.category, topic),
        gte(analyticsRankResultsTable.date, startDate),
        lte(analyticsRankResultsTable.date, endDate),
      ))
    if (data.length !== 1) {
      throw new Error('Failed to get sum samples')
    }
    return parseFloat(data[0].sum as string) ?? 0
  },
  async getSelfBrandOccurencesByPrompts(promptIds: string[], startDate: string, endDate: string) {
    const data = await conn
      .select({
        sum: sum(analyticsRankResultsTable.occurrences),
        averageRank: avg(analyticsRankResultsTable.averageRank),
      })
      .from(analyticsRankResultsTable)
      .where(and(
        eq(analyticsRankResultsTable.isSelfBrand, true),
        inArray(analyticsRankResultsTable.promptId, promptIds),
        gte(analyticsRankResultsTable.date, startDate),
        lte(analyticsRankResultsTable.date, endDate),
      ))
    if (data.length !== 1) {
      throw new Error('Failed to get sum samples')
    }
    const value = parseFloat(data[0].sum as string) ?? 0
    if (value === null || value === undefined || isNaN(value)) {
     return { sum: 0, averageRank: 0 }
    }
    return { sum: value, averageRank: parseFloat(data[0].averageRank as string) ?? 0 }
  },
  async getSelfBrandOccurencesAggregateByPrompts(promptIds: string[], startDate: string, endDate: string) {
    const data = await conn
      .select({
        promptId: analyticsRankResultsTable.promptId,
        sum: sum(analyticsRankResultsTable.occurrences),
      })
      .from(analyticsRankResultsTable)
      .groupBy(analyticsRankResultsTable.promptId)
      .where(and(
        eq(analyticsRankResultsTable.isSelfBrand, true),
        inArray(analyticsRankResultsTable.promptId, promptIds),
        gte(analyticsRankResultsTable.date, startDate),
        lte(analyticsRankResultsTable.date, endDate),
      ))
    return data.map(row => ({
      promptId: row.promptId,
      sum: parseFloat(row.sum as string) ?? 0,
    }))
  },
  async getTopBrandsByPrompts(promptIds: string[], startDate: string, endDate: string) {
    const res = await conn.select({
      brand: analyticsRankResultsTable.brand,
      totalOccurences: sum(analyticsRankResultsTable.occurrences),
      isSelfBrand: analyticsRankResultsTable.isSelfBrand,
    })
    .from(analyticsRankResultsTable)
    .where(and(
      inArray(analyticsRankResultsTable.promptId, promptIds),
      gte(analyticsRankResultsTable.date, startDate),
      lte(analyticsRankResultsTable.date, endDate),
    ))
    .groupBy(analyticsRankResultsTable.brand, analyticsRankResultsTable.isSelfBrand)
    .orderBy(({ totalOccurences, isSelfBrand }) => [desc(isSelfBrand), desc(totalOccurences)])
    .limit(20)

    return res.map(row => ({
      brand: row.brand,
      totalOccurences: parseFloat(row.totalOccurences as string),
      isSelfBrand: row.isSelfBrand,
    }))
  },
  async getTopBrands(brandId: string, startDate: string, endDate: string) {
    const res = await conn.select({
      brand: analyticsRankResultsTable.brand,
      totalOccurences: sum(analyticsRankResultsTable.occurrences),
      isSelfBrand: analyticsRankResultsTable.isSelfBrand,
    })
    .from(analyticsRankResultsTable)
    .where(and(
      eq(analyticsRankResultsTable.brandId, brandId),
      gte(analyticsRankResultsTable.date, startDate),
      lte(analyticsRankResultsTable.date, endDate),
    ))
    .groupBy(analyticsRankResultsTable.brand, analyticsRankResultsTable.isSelfBrand)
    .orderBy(({ totalOccurences, isSelfBrand }) => [desc(isSelfBrand), desc(totalOccurences)])
    .limit(20)

    return res.map(row => ({
      brand: row.brand,
      totalOccurences: parseFloat(row.totalOccurences as string),
      isSelfBrand: row.isSelfBrand,
    }))
  },
  async loadTopSumByPromptIds(promptIds: string[], brandId: string, limit: number, date: string) {
    const data = await conn
      .select({
        sum: sum(analyticsRankResultsTable.occurrences),
      })
      .from(analyticsRankResultsTable)
      .where(and(
        eq(analyticsRankResultsTable.brandId, brandId),
        inArray(analyticsRankResultsTable.promptId, promptIds),
        eq(analyticsRankResultsTable.date, date),
      ))
      .orderBy(({ sum }) => desc(sum))
      .groupBy(analyticsRankResultsTable.brand)
      .limit(limit)
    return data.map(result => parseFloat(result.sum as string ?? '0'))
  },
})
