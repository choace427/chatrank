import { and, inArray, avg, desc, sql, eq, ilike, max, count, min, gte, lte, cosineDistance, or, like } from 'drizzle-orm'
import type { DatabaseConnection, CascadeTable } from '../../db'
import { analyticsRankCitationsTable, type InsertAnalyticsRankCitation, type SelectAnalyticsRankCitation } from '../../schema'
import { contentTaxonomies } from '@chatrank/interface'

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'brand') {
      conn.delete(analyticsRankCitationsTable).where(inArray(analyticsRankCitationsTable.brandId, ids))
    }
    if (tableDeleted === 'organization') {
      conn.delete(analyticsRankCitationsTable).where(inArray(analyticsRankCitationsTable.organizationId, ids))
    }
    if (tableDeleted === 'prompt') {
      conn.delete(analyticsRankCitationsTable).where(inArray(analyticsRankCitationsTable.promptId, ids))
    }
  },
  async createBatch(
    rankResults: InsertAnalyticsRankCitation[]
  ): Promise<SelectAnalyticsRankCitation[]> {
    if (rankResults.length === 0) return []
    const newRankResults = await conn.insert(analyticsRankCitationsTable).values(rankResults).returning()
    return newRankResults
  },
  async clearForRun(date: string, promptId: string) {
    await conn.delete(analyticsRankCitationsTable).where(and(
      eq(analyticsRankCitationsTable.date, date),
      eq(analyticsRankCitationsTable.promptId, promptId),
    ))
  },
  async listByDateAndPromptId(date: string, promptId: string) {
    const results = await conn
      .select()
      .from(analyticsRankCitationsTable)
      .where(and(
        eq(analyticsRankCitationsTable.date, date),
        eq(analyticsRankCitationsTable.promptId, promptId),
      ))
    return results
  },
  async newsStoriesSearch(brandId: string, search: {
    brands?: string[],
    date: string,
    queryEmbedding?: number[],
    limit: number,
    offset: number,
  }): Promise<SelectAnalyticsRankCitation[]> {
    const { brands, date, queryEmbedding, limit, offset } = search
    // Set the search parameters for HNSW index
    await conn.execute(sql`SET hnsw.ef_search = 100`)
    
    const results = await conn
      .select()
      .from(analyticsRankCitationsTable)
      .where(and(
        eq(analyticsRankCitationsTable.brandId, brandId),
        eq(analyticsRankCitationsTable.date, date),
        ...(brands ? [
          or(...brands.map(b => ilike(sql`${analyticsRankCitationsTable.brands}::text`, `%${b}%`)))
        ] : []),
      ))
      .orderBy(queryEmbedding ? desc(sql<number>`1 - (${cosineDistance(analyticsRankCitationsTable.contentEmbedding, queryEmbedding)})`) : desc(analyticsRankCitationsTable.promptContentCosineSimilarity))
      .limit(limit)
      .offset(offset)
    
    return results
  },
  async topResultsByBrandAndPromptId(brand: string, promptIds: string[], startDate: string, endDate: string) {
    const results = await conn.select({   
      id: min(analyticsRankCitationsTable.id),   
      url: analyticsRankCitationsTable.url,
      contentFormat: min(analyticsRankCitationsTable.contentFormat),
      contentPlacement: min(analyticsRankCitationsTable.contentPlacement),
      contentSourceType: min(analyticsRankCitationsTable.contentSourceType),
      title: analyticsRankCitationsTable.title,
      promptContentCosineSimilarity: max(analyticsRankCitationsTable.promptContentCosineSimilarity),
      snippet: max(analyticsRankCitationsTable.snippet),
      pageAuthority: max(analyticsRankCitationsTable.pageAuthority),
      count: count(),
    })
      .from(analyticsRankCitationsTable)
      .where(and(
        ilike(sql`${analyticsRankCitationsTable.brands}::text`, `%${brand}%`),
        inArray(analyticsRankCitationsTable.promptId, promptIds),
        gte(analyticsRankCitationsTable.date, startDate),
        lte(analyticsRankCitationsTable.date, endDate)
      ))
      .groupBy((t) => [t.url, t.title])
      .orderBy((t) => [desc(t.count), desc(t.promptContentCosineSimilarity)])
      .limit(10)
    return results
  },
  async topResultsByBrandAndPromptIdAndTaxonomy(args: {
    promptIds: string[],
    startDate: string,
    endDate: string,
    contentFormats: string[],
    contentPlacements: string[],
    contentSourceTypes: string[],
    limit: number
  }) {
    const { promptIds, startDate, endDate, contentFormats, contentPlacements, contentSourceTypes, limit } = args
    const results = await conn.select({   
      id: min(analyticsRankCitationsTable.id),   
      url: analyticsRankCitationsTable.url,
      contentFormat: min(analyticsRankCitationsTable.contentFormat),
      contentPlacement: min(analyticsRankCitationsTable.contentPlacement),
      contentSourceType: min(analyticsRankCitationsTable.contentSourceType),
      title: analyticsRankCitationsTable.title,
      promptContentCosineSimilarity: max(analyticsRankCitationsTable.promptContentCosineSimilarity),
      snippet: max(analyticsRankCitationsTable.snippet),
      pageAuthority: max(analyticsRankCitationsTable.pageAuthority),
      count: count(),
    })
      .from(analyticsRankCitationsTable)
      .where(and(
        inArray(analyticsRankCitationsTable.promptId, promptIds),
        gte(analyticsRankCitationsTable.date, startDate),
        lte(analyticsRankCitationsTable.date, endDate),
        ...(contentFormats.map(item => like(analyticsRankCitationsTable.contentFormat, `%${item}%`))),
        ...(contentPlacements.map(item => like(analyticsRankCitationsTable.contentPlacement, `%${item}%`))),
        ...(contentSourceTypes.map(item => like(analyticsRankCitationsTable.contentSourceType, `%${item}%`)))
      ))
      .groupBy((t) => [t.url, t.title])
      .orderBy((t) => [desc(t.count), desc(t.promptContentCosineSimilarity)])
      .limit(limit)
    return results.map(r => ({
      id: r.id ?? `id-${r.url}-${r.title}`,
      url: r.url,
      contentFormat: r.contentFormat,
      contentPlacement: r.contentPlacement,
      contentSourceType: r.contentSourceType,
      title: r.title,
      promptContentCosineSimilarity: r.promptContentCosineSimilarity,
      snippet: r.snippet,
      pageAuthority: r.pageAuthority,
    }))
  },
  async citationRelevanceByPromptIds(promptIds: string[], date: string) {
    const results = await conn.select({
      // 20% weight is from cosine similarity of result
      // rest is from the page authority of result w/ a boost
      avg: avg(sql`
        (0.2 * ${analyticsRankCitationsTable.promptContentCosineSimilarity})
        + (0.025 * ${analyticsRankCitationsTable.pageAuthority} * 0.8)
      `)
    })
      .from(analyticsRankCitationsTable)
      .where(and(
        inArray(analyticsRankCitationsTable.promptId, promptIds),
        eq(analyticsRankCitationsTable.date, date)
      ))
    return Math.abs(parseFloat(results[0].avg ?? '0'))
  },
  async updateAuthority(id: string, pageAuthority: number) {
    await conn.update(analyticsRankCitationsTable).set({
      pageAuthority,
    }).where(eq(analyticsRankCitationsTable.id, id))
  },
  async loadMetadataStats(
    promptIds: string[],
    startDate: string,
    endDate: string,
    sourceTypes: string[],
    contentFormats: string[],
    contentPlacements: string[],
    limit: number
  ) {
    const [
      total,
      metaStats
    ] = await Promise.all([
      // Total count
      conn.select({
        count: count(),
      })
        .from(analyticsRankCitationsTable)
        .where(and(
          inArray(analyticsRankCitationsTable.promptId, promptIds),
          gte(analyticsRankCitationsTable.date, startDate),
          lte(analyticsRankCitationsTable.date, endDate),
        )),
      // Content metadata stats
      conn.select({
        count: count(),
        contentFormat: analyticsRankCitationsTable.contentFormat,
        contentPlacement: analyticsRankCitationsTable.contentPlacement,
        contentSourceType: analyticsRankCitationsTable.contentSourceType,
      })
        .from(analyticsRankCitationsTable)
        .where(and(
          inArray(analyticsRankCitationsTable.promptId, promptIds),
          gte(analyticsRankCitationsTable.date, startDate),
          lte(analyticsRankCitationsTable.date, endDate),
          inArray(analyticsRankCitationsTable.contentSourceType, sourceTypes),
          inArray(analyticsRankCitationsTable.contentFormat, contentFormats),
          inArray(analyticsRankCitationsTable.contentPlacement, contentPlacements),
        ))
        .groupBy((t) => [t.contentFormat, t.contentPlacement, t.contentSourceType])
        .orderBy((t) => [desc(t.count)])
        .limit(limit)
    ])

    return {
      total: total[0].count,
      results: metaStats.map(m => ({
        ...m,
        contentFormat: contentTaxonomies.parseContentFormat(m.contentFormat),
        contentPlacement: contentTaxonomies.parseContentPlacement(m.contentPlacement),
        contentSourceType: contentTaxonomies.parseContentSourceType(m.contentSourceType)
      }))
    }
  }
})
