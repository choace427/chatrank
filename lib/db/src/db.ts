import type { NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as models from './models'
import { drizzle } from 'drizzle-orm/neon-http'
import { neon } from '@neondatabase/serverless'


export type DatabaseConnection = NeonHttpDatabase
export type CascadeTable = 'prompt' | 'brand' | 'organization'

type CascadeConnection = {
  cascade: (tableDeleted: CascadeTable, ids: string[]) => void
}

type ConnectionCollection = Record<string, CascadeConnection | Record<string, CascadeConnection>>

export const connect = (conn: DatabaseConnection) => ({
  blogs: models.blogs.connect(conn),
  blogAuthors: models.blogAuthors.connect(conn),
  organizations: models.organizations.connect(conn),
  organizationEntitlements: models.organizationEntitlements.connect(conn),
  users: models.users.connect(conn),
  rewardfulReferrals: models.rewardfulReferrals.connect(conn),
  brands: models.brands.connect(conn),
  integrationConnections: models.integrationConnections.connect(conn),
  brandMetadata: models.brandMetadata.connect(conn),
  templates: models.templates.connect(conn),
  usage: models.usage.connect(conn),
  analytics: {
    prompts: models.analytics.prompts.connect(conn),
    rankResults: models.analytics.rankResults.connect(conn),
    rankCitations: models.analytics.rankCitations.connect(conn),
  },
  pipeline: {
    rankWebQueries: models.pipeline.rankWebQueries.connect(conn),
    rankWebResults: models.pipeline.rankWebResults.connect(conn),
    rankRagResults: models.pipeline.rankRagResults.connect(conn),
    keywords: models.pipeline.keywords.connect(conn),
    keywordRoughPassCohorts: models.pipeline.keywordRoughPassCohorts.connect(conn),
    keywordFinalCohorts: models.pipeline.keywordFinalCohorts.connect(conn),
    promptBrandRelativeScore: models.pipeline.promptBrandRelativeScore.connect(conn),
  },
  infra: {
    jobRuns: models.infra.jobRuns.connect(conn),
    jobTasks: models.infra.jobTasks.connect(conn),
  },
  rollups: {
    dailyPrompts: models.rollup.dailyPrompts.connect(conn),
  },
  scraper: models.scraper.connect(conn),
}) satisfies ConnectionCollection

export const connectServerless = (conn: string) => {
  return connect(drizzle({ client: neon(conn) }))
}

export type Database = ReturnType<typeof connect>

const allConnections = (db: Database) => {
  const connections: CascadeConnection[] = []
  for (const value of Object.values(db)) {
    if ('cascade' in value) {
      connections.push(value)
    }
  }
  return connections
}

export const cascadeDelete = (db: Database, tableDeleted: CascadeTable, ids: string[]) => {
  const connections = allConnections(db)
  for (const connection of connections) {
    connection.cascade(tableDeleted, ids)
  }
}
