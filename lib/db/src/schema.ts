import { pgTable, bigint, doublePrecision, text, json, index, uniqueIndex, boolean, integer, vector, unique } from "drizzle-orm/pg-core";
import { z } from 'zod'

// uid with timestamp prefix for natural sorting on creation
const uid = () => `${Date.now().toString(36).substring(0, 8)}${Math.random().toString(36).slice(2).substring(0, 8)}`;

const withBaseColumns = (idPrefix: string) => ({
  id: text().primaryKey().$defaultFn(() => `${idPrefix}_${uid()}`),
  created: bigint({ mode: 'number' }).notNull().$defaultFn(() => Date.now()),
  updated: bigint({ mode: 'number' }).notNull().$onUpdateFn(() => Date.now()),
}) as const

// ==================== CONTENT MANAGEMENT ====================

/**
 * Blog posts table for storing articles and content
 * Used for ChatRank's website's blog + guides sections
 */
export const blogsTable = pgTable('blogs', {
  ...withBaseColumns('blg'),
  title: text().notNull(),
  content: text().notNull().$default(() => ''),
  slug: text().notNull().unique(),
  summary: text().notNull().$default(() => ''),
  categories: text().array().$default(() => []),
  authorId: text(),
  bannerImageUri: text(),
  format: text().notNull().default('blog'),
  contentEmbedding: vector('contentEmbedding', { dimensions: 1536 }),
  status: text().notNull().$default(() => 'draft'),
}, (table) => [
  index('slug_index').on(table.slug),
  index('format_index').on(table.format),
  index('content_embedding_idx').using('hnsw', table.contentEmbedding.op('vector_cosine_ops')).with({ m: 16, ef_construction: 64 }),
]);

/**
 * Blog authors table for storing information about content creators
 * Linked to blog posts via authorId
 */
export const blogAuthorsTable = pgTable('blogAuthors', {
  ...withBaseColumns('blgaut'),
  name: text(),
  imageUri: text(),
  description: text(),
});

// ==================== USER MANAGEMENT ====================

export const StripeSubscriptionStateValid = z.object({
  kind: z.literal('subscription'),
  subscriptionId: z.string(),
  status: z.string(),
  priceId: z.string(),
  // currentPeriodEnd: z.number(),
  // currentPeriodStart: z.number(),
  // cancelAtPeriodEnd: z.boolean(),
  paymentMethod: z.object({
    brand: z.string().nullable(),
    last4: z.string().nullable(),
  }).nullable(),
})
const StripeSubscriptionStateNone = z.object({
  kind: z.literal('none'),
})

export const StripeSubscriptionState = z.discriminatedUnion('kind', [StripeSubscriptionStateValid, StripeSubscriptionStateNone])

type StripeSubscriptionState = z.infer<typeof StripeSubscriptionState>

/**
 * Organizations table for storing company/client information
 * Top-level entity that owns brands and has users as members
 */
export const organizationsTable = pgTable('organizations', {
  ...withBaseColumns('org'),
  name: text().notNull(),
  plan: text(),
  isPlanPaymentActive: boolean().notNull().default(false),
  /** Whether to automatically sync billing status between stripe and our db. Only disabled when manually controlled via admin */
  autoSyncBillingStatus: boolean().notNull().default(true),
  owners: text().array().notNull().$default(() => []),
  isAgency: boolean().notNull().default(false),
  managedByAgencyId: text(),
  stripeCustomerId: text(),
  stripeSubscriptionState: json().$type<StripeSubscriptionState>().default({ kind: 'none' }),
});

export const organizationEntitlementsTable = pgTable('organization_entitlements', {
  ...withBaseColumns('org_ent'),
  organizationId: text().notNull(),
  rankingPipelineUpdateFrequency: text().notNull().$default(() => 'never'),
}, (table) => ({
  organizationIdUniqueIdx: uniqueIndex('org_ent_org_id_uidx').on(table.organizationId),
  pipelineUpdateFrequencyIdx: index('org_ent_pipeline_update_frequency_idx').on(table.rankingPipelineUpdateFrequency),
}));

/**
 * Users table for storing user account information
 * Users can be members of organizations with specific roles
 */
export const usersTable = pgTable('users', {
  ...withBaseColumns('usr'),
  email: text().notNull().unique(),
  name: text().notNull(),
  avatarUrl: text(),
  role: text().notNull().$default(() => 'member'),
  memberships: json().$type<Array<{ id: string, kind: string }>>().$default(() => []),
  isAgencyAccessUser: boolean().notNull().default(false),
}, (table) => ({
  emailUniqueIdx: uniqueIndex('usr_email_uidx').on(table.email),
  isAgencyAccessUserIdx: index('usr_is_agency_access_user_idx').on(table.isAgencyAccessUser),
}));

export const rewardfulReferralsTable = pgTable('rewardful_referrals', {
  ...withBaseColumns('rwf_ref'),
  userId: text().notNull(),
  referralId: text().notNull(),
}, (table) => ({
  userIdReferralIdIdx: uniqueIndex('rwf_ref_user_id_referral_id_idx').on(table.userId, table.referralId),
  userIdIdx: index('rwf_ref_user_id_idx').on(table.userId),
}))

/**
 * Brands table for storing brand information
 * Brands belong to organizations and are the main entity for analytics
 */
export const brandsTable = pgTable('brands', {
  ...withBaseColumns('brnd'),
  organizationId: text().notNull().references(() => organizationsTable.id, { onDelete: 'cascade' }),
  name: text().notNull(),
  domain: text(),
  imageUri: text(),
  currentSnapshotDate: text(),
});

export const brandMetadataTable = pgTable('brand_metadata', {
  ...withBaseColumns('brnd_meta'),
  generatedForDomain: text(),
  brandId: text().notNull().references(() => brandsTable.id, { onDelete: 'cascade' }),
  locality: text().notNull(),
  location: text(),
  classification: text().notNull(),
  verticals: text().array().notNull(),
  niches: text().array().notNull(),
  targetAudiences: text().array().notNull(),
  audienceIsolation: doublePrecision().notNull(),
  description: text().notNull(),
});

export const integrationConnectionsTable = pgTable('integration_connections', {
  ...withBaseColumns('int_conn'),
  organizationId: text().notNull(),
  brandId: text().notNull(),
  createdByUserId: text().notNull(),
  integrationKey: text().notNull(),
  state: text().notNull().default('pending'),
  data: json().notNull().default(() => ({})),
})

export const templatesTable = pgTable('templates', {
  ...withBaseColumns('tmpl'),
  name: text().notNull(),
  description: text(),
  published: boolean().notNull().default(false),
  content: text().notNull(),
  contentPlacements: text().array().notNull().$default(() => []),
  contentFormats: text().array().notNull().$default(() => []),
  contentSourceTypes: text().array().notNull().$default(() => []),
  contentEmbedding: vector('contentEmbedding', { dimensions: 1536 }),
});

// ==================== ANALYTICS ====================

/**
 * Analytics prompts table for storing search prompts used for brand analysis
 * These prompts are used to generate search queries and measure brand performance
 */
export const analyticsPromptsTable = pgTable('analytics_prompts', {
  ...withBaseColumns('alyt_prmpt'),
  prompt: text().notNull(),
  brandId: text().notNull().references(() => brandsTable.id, { onDelete: 'cascade' }),
  category: text().notNull(),
  source: text().notNull(),
});

const hasOrganizationBaseColumns = () => ({
  organizationId: text().notNull(),
})

const hasBrandBaseColumns = () => ({
  ...hasOrganizationBaseColumns(),
  brandId: text().notNull(),
})

const hasPromptBaseColumns = () => ({
  ...hasBrandBaseColumns(),
  promptId: text().notNull(),
})

// ==================== ROLLUPS ====================

/**
 * Rollup daily prompts table for aggregating prompt performance by day
 * Stores daily metrics for each prompt's performance
 */
export const rollupDailyPromptsTable = pgTable('rollup_dailyprompts', {
  ...withBaseColumns('rol_dprompts'),
  ...hasPromptBaseColumns(),
  averageRank: doublePrecision().notNull().default(0),
  occurrencePercentage: doublePrecision().notNull().default(0),
  samples: bigint({ mode: 'number' }).notNull().default(0),
  totalOccurences: bigint({ mode: 'number' }).notNull().default(0),
  date: text().notNull(), // yyyy-mm-dd
});

/**
 * Analytics rank results table for storing search ranking results
 * Tracks how brands rank for specific prompts in search results
 */
export const analyticsRankResultsTable = pgTable('analytics_rankres', {
  ...withBaseColumns('alyt_rnkres'),
  ...hasPromptBaseColumns(),
  averageRank: doublePrecision().notNull(),
  occurrencePercentage: doublePrecision().notNull(),
  occurrences: bigint({ mode: 'number' }).notNull(),
  sampleSize: bigint({ mode: 'number' }).notNull(),
  model: text().notNull(),
  brand: text().notNull(),
  isSelfBrand: boolean().notNull().default(false),
  date: text().notNull(), // yyyy-mm-dd
}, (table) => ({
  // Index for list() queries
  brandIdCreatedIdx: index('analytics_rankres_brandid_created_idx').on(table.brandId, table.created),
  
  // Index for date+promptId queries (listByDateAndPromptId, clearForRun)
  datePromptIdx: index('analytics_rankres_date_prompt_idx').on(table.date, table.promptId),
  
  // Composite index for self-brand analytics queries
  selfBrandAnalyticsIdx: index('analytics_rankres_selfbrand_analytics_idx').on(
    table.brandId,
    table.date,
    table.isSelfBrand,
    table.model
  ),
  
  // Index for brand-based aggregation queries
  brandOccurrenceIdx: index('analytics_rankres_brand_occurrence_idx').on(table.brand, table.occurrencePercentage)
}));

/**
 * Analytics rank citations table for storing search result citations
 * Tracks specific URLs and snippets that mention brands in search results
 */
export const analyticsRankCitationsTable = pgTable('analytics_rankcite', {
  ...withBaseColumns('alyt_rnkcite'),
  ...hasPromptBaseColumns(),
  title: text().notNull(),
  url: text().notNull(),
  origin: text().notNull(),
  snippet: text().notNull(),
  promptContentCosineSimilarity: doublePrecision().notNull(),
  contentEmbedding: vector('contentEmbedding', { dimensions: 1536 }),
  brands: json().$type<{ results: { brand: string, snippets: string[] }[] }>().notNull(),
  contentPlacement: text().notNull().default('unknown'),
  contentFormat: text().notNull().default('unknown'),
  contentSourceType: text().notNull().default('unknown'),
  searchEngine: text().notNull(),
  pageAuthority: doublePrecision().notNull().default(0),
  date: text().notNull(), // yyyy-mm-dd
}, (table) => ({
  datePromptIdx: index('analytics_rankcite_date_prompt_idx').on(table.date, table.promptId),
  brandIdIdx: index('analytics_rankcite_brandid_idx').on(table.brandId),
  // search by latest summary embedding using HNSW index
  contentEmbeddingIdx: index('analytics_rankcite_content_embedding_idx').using('hnsw', table.contentEmbedding.op('vector_cosine_ops')).with({ m: 16, ef_construction: 64 }),
}));

// ==================== PIPELINE ====================

/**
 * Pipeline rank web queries table for storing search queries
 * Generated from prompts to search the web for brand mentions
 */
export const pipelineRankWebQueriesTable = pgTable('pipeline_rankwebqueries', {
  ...withBaseColumns('ppl_rnkwebqry'),
  ...hasPromptBaseColumns(),
  prompt: text().notNull(),
  query: text().notNull(),
  date: text().notNull(), // yyyy-mm-dd
}, (table) => ({
  datePromptIdx: index('pipeline_rankwebqueries_date_prompt_idx').on(table.date, table.promptId)
}));

/**
 * Pipeline rank web results table for storing raw search results
 * Contains the actual search results returned for each query
 */
export const pipelineRankWebResultsTable = pgTable('pipeline_rankwebres', {
  ...withBaseColumns('ppl_rnkres'),
  ...hasPromptBaseColumns(),
  query: text().notNull(),
  searchEngine: text().notNull(),
  webQueryId: text().notNull(),
  url: text().notNull(),
  title: text().notNull(),
  snippet: text().notNull(),
  duration: doublePrecision().notNull(),
  metadata: json().$type<any>().$defaultFn(() => ({})),
  date: text().notNull(), // yyyy-mm-dd
}, (table) => ({
  datePromptIdx: index('pipeline_rankwebres_date_prompt_idx').on(table.date, table.promptId),
  webQueryDateIdx: index('pipeline_rankwebres_webquery_date_idx').on(table.webQueryId, table.date)
}));

/**
 * Pipeline rank RAG results table for storing AI-processed search results
 * Contains brand rankings generated by RAG models from search results
 */
export const pipelineRankRagResultsTable = pgTable('pipeline_rankragres', {
  ...withBaseColumns('ppl_rnkragres'),
  ...hasPromptBaseColumns(),
  query: text().notNull(),
  webQueryId: text().notNull(),
  model: text().notNull(),
  searchEngine: text().notNull(),
  ranking: json().$type<{ results: { brand: string }[] }>().notNull(),
  date: text().notNull(), // yyyy-mm-dd
  duration: doublePrecision().notNull(),
}, (table) => ({
  datePromptIdx: index('pipeline_rankragres_date_prompt_idx').on(table.date, table.promptId),
  dateBrandIdx: index('pipeline_rankragres_date_brand_idx').on(table.date, table.brandId),
}));

/**
 * Pipeline keywords table for storing brand-related keywords
 * Used for keyword analysis and tracking
 */
export const pipelineKeywordsTable = pgTable('pipeline_keywords', {
  ...withBaseColumns('ppl_keywords'),
  ...hasBrandBaseColumns(),
  keywords: json().$type<Array<{ id: string, keyword: string, promptId: string, weight: number }>>().$default(() => []),
}, (table) => ({
  brandIdx: index('pipeline_keywords_brand_idx').on(table.brandId),
}));

/**
 * Pipeline keyword rough pass cohorts table for initial keyword grouping
 * Stores preliminary keyword cohorts before final processing
 */
export const pipelineKeywordRoughPassCohorts = pgTable('pipeline_keywordroughpasscohorts', {
  ...withBaseColumns('ppl_keyroughpass'),
  ...hasBrandBaseColumns(),
  keywords: json().$type<Array<{ keyword: string, cohortScore: number }>>().notNull(),
  roughPassIndex: bigint({ mode: 'number' }).notNull(),
  date: text().notNull(), // yyyy-mm-dd
}, (table) => ({
  brandDateIdx: index('pipeline_keywordroughpasscohorts_brand_date_idx').on(table.brandId, table.date),
}));

/**
 * Pipeline keyword final cohorts table for finalized keyword groupings
 * Stores final keyword cohorts after processing and analysis
 */
export const pipelineKeywordFinalCohorts = pgTable('pipeline_keywordfinalcohorts', {
  ...withBaseColumns('ppl_keyfinal'),
  ...hasBrandBaseColumns(),
  keywords: json().$type<Array<{ keyword: string, cohortScore: number }>>().notNull(),
  historicalKeywords: json().$type<Array<{ timestamp: number, keywords: Array<{ keyword: string, cohortScore: number }> }>>().notNull(),
  finalIndex: bigint({ mode: 'number' }).notNull(),
  date: text().notNull(), // yyyy-mm-dd
}, (table) => ({
  brandDateIdx: index('pipeline_keywordfinalcohorts_brand_date_idx').on(table.brandId, table.date),
}));

/**
 * Pipeline prompt brand relative score table for brand performance metrics
 * Tracks how brands perform relative to each other for specific prompts
 */
export const pipelinePromptBrandRelativeScore = pgTable('pipeline_promptbrandrelativescore', {
  ...withBaseColumns('ppl_promptbrandrelativescore'),
  ...hasPromptBaseColumns(),
  score: doublePrecision().notNull(),
  date: text().notNull(), // yyyy-mm-dd
}, (table) => ({
  promptDateIdx: index('pipeline_promptbrandrelativescore_prompt_date_idx').on(table.promptId, table.date),
}));

// ==================== INFRASTRUCTURE ====================

/**
 * Infrastructure job runs table for tracking background job execution
 * Stores metadata about job runs for monitoring and debugging
 */
export const infraJobRunsTable = pgTable('infra_jobruns', {
  ...withBaseColumns('infra_job_runs'),
  name: text().notNull(),
  jobType: text().notNull(),
  note: text().notNull().$default(() => ''),
  triggeredBy: text().notNull(),
  metadata: json().$type<any>().$defaultFn(() => ({})),
});

/**
 * Infrastructure job tasks table for tracking individual task execution
 * Stores detailed information about tasks within job runs
 */
export const infraJobTasksTable = pgTable('infra_jobtasks', {
  ...withBaseColumns('infra_job_tasks'),
  brandId: text(), // nullable for cross brand jobs
  jobRunId: text().notNull(),
  name: text().notNull(),
  status: text().notNull(),
  statusMessage: text().notNull().default(''),
  workflowName: text(),
  workflowInstanceId: text(),
  progress: doublePrecision().notNull().default(0),
  metadata: json().$type<any>().$defaultFn(() => ({})),
  started: bigint({ mode: 'number' }).$defaultFn(() => Date.now()),
}, (table) => ({
  statusJobRunIdx: index('infra_jobtasks_status_jobrun_idx').on(table.status, table.jobRunId),
  brandWorkflowNameIdx: index('infra_jobtasks_brand_workflow_name_idx').on(table.brandId, table.workflowName),
}));

// ==================== SCRAPER ====================

/**
 * Scraper pages table for tracking web pages to be scraped
 * Stores URLs and references to their latest snapshot
 */
export const scraperPagesTable = pgTable('scraper_pages', {
  ...withBaseColumns('scrp_page'),
  ...hasBrandBaseColumns(),
  url: text().notNull(),
  isScrapable: boolean().notNull().default(false),
  unscrapableRule: text(),
  isInLatestScan: boolean().notNull().default(false),
}, (table) => ({
  urlBrandIdx: unique('scraper_pages_url_brand_idx').on(table.url, table.brandId)
}));

/**
 * Scraper page snapshots table for storing page content over time
 * Captures the full content and metadata of a page at a specific point in time
 */
export const scraperPageSnapshotsTable = pgTable('scraper_page_snapshots', {
  ...withBaseColumns('scrp_snapshot'),
  ...hasBrandBaseColumns(),
  version: integer().notNull(),
  title: text(),
  isLatest: boolean().notNull().default(false),
  snapshotDate: bigint({ mode: 'number' }).$defaultFn(() => Date.now()),
  pageId: text().notNull().references(() => scraperPagesTable.id, { onDelete: 'cascade' }),
  markdown: text().notNull(),
  summary: text().notNull(),
  contentHashSha256: text().notNull(),
  contentEmbedding: vector('contentEmbedding', { dimensions: 1536 }).notNull(),
  summaryEmbedding: vector('summaryEmbedding', { dimensions: 1536 }).notNull(),
  diff: json().$type<{ edits: [number, string][] }>(),
  responseHeaders: json().$type<{ headers: Record<string, string> }>(),
  responseCode: integer().notNull(),
  url: text().notNull().default(''),
  responseUrl: text().notNull(),
  createdByJobTaskId: text().notNull(),
}, (table) => ({
  // search by page id and version
  pageIdVersionIdx: index('scraper_page_snapshots_pageid_version_idx').on(table.brandId, table.pageId, table.version),
  // page id and is latest
  pageIdLatestIdx: index('scraper_page_snapshots_pageid_latest_idx').on(table.brandId, table.pageId, table.isLatest),
  // search by content hash
  contentHashIdx: index('scraper_page_snapshots_content_hash_idx').on(table.brandId, table.isLatest, table.contentHashSha256),
  // find latest snapshots
  isLatestIdx: index('scraper_page_snapshots_is_latest_idx').on(table.brandId, table.isLatest),
  // search by latest summary embedding using HNSW index
  summaryEmbeddingIdx: index('scraper_page_snapshots_summary_embedding_idx').using('hnsw', table.summaryEmbedding.op('vector_cosine_ops')).with({ m: 16, ef_construction: 64 }),
  // search by latest content embedding using HNSW index
  contentEmbeddingIdx: index('scraper_page_snapshots_content_embedding_idx').using('hnsw', table.contentEmbedding.op('vector_cosine_ops')).with({ m: 16, ef_construction: 64 }),
  // composite index for brand + isLatest for filtering
  brandLatestIdx: index('scraper_page_snapshots_brand_latest_idx').on(table.brandId, table.isLatest),
}));

/**
 * Scraper page facts table for storing extracted information from pages
 * Contains structured data extracted from page content through AI processing
 */
export const scraperPageFactsTable = pgTable('scraper_page_facts', {
  ...withBaseColumns('scrp_fact'),
  ...hasBrandBaseColumns(),
  pageId: text().notNull(),
  /** Copy of isLatest from snapshot to avoid join */
  isLatest: boolean().notNull().default(false), // TODO consider deleting the old ones
  snapshotId: text().notNull(),
  question: text().notNull(),
  questionEmbedding: vector('questionEmbedding', { dimensions: 1536 }).notNull(),
  fact: text().notNull(),
  snippet: text().notNull(),
  snippetEmbedding: vector('snippetEmbedding', { dimensions: 1536 }).notNull(),
}, (table) => ({
  // list all facts for snapshot
  pageSnapshotIdx: index('scraper_page_facts_page_snapshot_idx').on(table.brandId, table.snapshotId),
  // search for latest facts by brand
  brandLatestIdx: index('scraper_page_facts_brand_latest_idx').on(table.brandId, table.isLatest),
  // vector search index using HNSW
  snippetEmbeddingIdx: index('scraper_page_facts_snippet_embedding_idx').using('hnsw', table.snippetEmbedding.op('vector_cosine_ops')).with({ m: 16, ef_construction: 64 }),
  questionEmbeddingIdx: index('scraper_page_facts_question_embedding_idx').using('hnsw', table.questionEmbedding.op('vector_cosine_ops')).with({ m: 16, ef_construction: 64 }),
}));

/**
 * Scraper page validations table for storing content validation results
 * Tracks issues and quality metrics for scraped page content
 */
export const scraperPageValidationsTable = pgTable('scraper_page_validations', {
  ...withBaseColumns('scrp_valid'),
  ...hasBrandBaseColumns(),
  pageId: text().notNull(),
  /** Copy of isLatest from snapshot to avoid join */
  isLatest: boolean().notNull().default(false), // TODO consider deleting the old ones
  snapshotId: text().notNull(),
  level: integer().notNull(), // 1 = info, 2 = warning, 3 = error, 4 = critical
  category: text().notNull(), // e.g. "content", "structure", "metadata"
  rule: text().notNull(),
  metadata: json().$type<any>().$defaultFn(() => ({})),
}, (table) => ({
  // list all validations for snapshot
  pageSnapshotIdx: index('scraper_page_validations_page_snapshot_idx').on(table.brandId, table.snapshotId),
  // list validations for brand by level/category
  levelCategoryIdx: index('scraper_page_validations_level_category_latest_idx').on(table.brandId, table.isLatest, table.level, table.category),
  // add index for latest validations by brand
  latestValidationsIdx: index('scraper_page_validations_latest_idx').on(table.brandId, table.isLatest),
}));

// ==================== USAGE ====================

export const customerResourceUsageTable = pgTable('customer_resource_usage', {
  ...withBaseColumns('customer_resource_usage'),
  ...hasBrandBaseColumns(),
  promptId: text(),
  resourceName: text().notNull(),
  creditsConsumed: integer().notNull(),
  usedByName: text().notNull(),
  usedByUserId: text(),
  isAdhoc: boolean().notNull(),
  centsUSDConsumedEstimate: integer().notNull(),
  internalResourceName: text().notNull(),
  internalResourceSKU: text().notNull(),
})

// Export types for the scraper tables
export type InsertScraperPage = typeof scraperPagesTable.$inferInsert;
export type SelectScraperPage = typeof scraperPagesTable.$inferSelect;
export type InsertScraperPageSnapshot = typeof scraperPageSnapshotsTable.$inferInsert;
export type SelectScraperPageSnapshot = typeof scraperPageSnapshotsTable.$inferSelect;
export type InsertScraperPageFact = typeof scraperPageFactsTable.$inferInsert;
export type SelectScraperPageFact = typeof scraperPageFactsTable.$inferSelect;
export type InsertScraperPageValidation = typeof scraperPageValidationsTable.$inferInsert;
export type SelectScraperPageValidation = typeof scraperPageValidationsTable.$inferSelect;

export type InsertIntegrationConnection = typeof integrationConnectionsTable.$inferInsert;
export type SelectIntegrationConnection = typeof integrationConnectionsTable.$inferSelect;

// Analytics
export type InsertAnalyticsPrompt = typeof analyticsPromptsTable.$inferInsert;
export type SelectAnalyticsPrompt = typeof analyticsPromptsTable.$inferSelect;
export type InsertAnalyticsRankResult = typeof analyticsRankResultsTable.$inferInsert;
export type SelectAnalyticsRankResult = typeof analyticsRankResultsTable.$inferSelect;
export type InsertAnalyticsRankCitation = typeof analyticsRankCitationsTable.$inferInsert;
export type SelectAnalyticsRankCitation = typeof analyticsRankCitationsTable.$inferSelect;

// Rollups
export type InsertRollupDailyPrompts = typeof rollupDailyPromptsTable.$inferInsert;
export type SelectRollupDailyPrompts = typeof rollupDailyPromptsTable.$inferSelect;

// Pipeline - Rag
export type InsertPipelineRankWebQuery = typeof pipelineRankWebQueriesTable.$inferInsert;
export type SelectPipelineRankWebQuery = typeof pipelineRankWebQueriesTable.$inferSelect;
export type InsertPipelineRankWebResult = typeof pipelineRankWebResultsTable.$inferInsert;
export type SelectPipelineRankWebResult = typeof pipelineRankWebResultsTable.$inferSelect;
export type InsertPipelineRankRagResult = typeof pipelineRankRagResultsTable.$inferInsert;
export type SelectPipelineRankRagResult = typeof pipelineRankRagResultsTable.$inferSelect;

export type InsertPipelineKeywords = typeof pipelineKeywordsTable.$inferInsert;
export type SelectPipelineKeywords = typeof pipelineKeywordsTable.$inferSelect;
export type InsertPipelineKeywordRoughPassCohorts = typeof pipelineKeywordRoughPassCohorts.$inferInsert;
export type SelectPipelineKeywordRoughPassCohorts = typeof pipelineKeywordRoughPassCohorts.$inferSelect;
export type InsertPipelineKeywordFinalCohorts = typeof pipelineKeywordFinalCohorts.$inferInsert;
export type SelectPipelineKeywordFinalCohorts = typeof pipelineKeywordFinalCohorts.$inferSelect;
export type InsertPipelinePromptBrandRelativeScore = typeof pipelinePromptBrandRelativeScore.$inferInsert;
export type SelectPipelinePromptBrandRelativeScore = typeof pipelinePromptBrandRelativeScore.$inferSelect;

// Infra
export type InsertInfraJobRun = typeof infraJobRunsTable.$inferInsert;
export type SelectInfraJobRun = typeof infraJobRunsTable.$inferSelect;
export type InsertInfraJobTask = typeof infraJobTasksTable.$inferInsert;
export type SelectInfraJobTask = typeof infraJobTasksTable.$inferSelect;

// User
export type InsertBrand = typeof brandsTable.$inferInsert;
export type SelectBrand = typeof brandsTable.$inferSelect;
export type InsertBlog = typeof blogsTable.$inferInsert;
export type SelectBlog = typeof blogsTable.$inferSelect;
export type InsertBlogAuthor = typeof blogAuthorsTable.$inferInsert;
export type SelectBlogAuthor = typeof blogAuthorsTable.$inferSelect;
export type InsertOrganization = typeof organizationsTable.$inferInsert;
export type SelectOrganization = typeof organizationsTable.$inferSelect;
export type InsertUser = typeof usersTable.$inferInsert;
export type SelectUser = typeof usersTable.$inferSelect;
export type InsertRewardfulReferral = typeof rewardfulReferralsTable.$inferInsert;
export type SelectRewardfulReferral = typeof rewardfulReferralsTable.$inferSelect;
export type InsertOrganizationEntitlements = typeof organizationEntitlementsTable.$inferInsert;
export type SelectOrganizationEntitlements = typeof organizationEntitlementsTable.$inferSelect;

// App Data
export type InsertBrandMetadata = typeof brandMetadataTable.$inferInsert;
export type SelectBrandMetadata = typeof brandMetadataTable.$inferSelect;
export type InsertTemplate = typeof templatesTable.$inferInsert;
export type SelectTemplate = typeof templatesTable.$inferSelect;

// Usage
export type InsertCustomerResourceUsage = typeof customerResourceUsageTable.$inferInsert;
export type SelectCustomerResourceUsage = typeof customerResourceUsageTable.$inferSelect;
