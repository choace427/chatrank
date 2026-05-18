import { DatabaseConnection } from '../db'
import { eq, inArray, isNotNull } from 'drizzle-orm'
import { organizationsTable } from '../schema'
import type { InsertOrganization } from '../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade: () => {
    // noop, root table
  },
  async list() {
    return conn
      .select()
      .from(organizationsTable)
      .orderBy(c => [c.plan, c.name])
  },

  async listWithStripeCustomerId() {
    return conn
      .select({ id: organizationsTable.id })
      .from(organizationsTable)
      .where(isNotNull(organizationsTable.stripeCustomerId))
  },

  async getById(id: string) {
    const [org] = await conn
      .select()
      .from(organizationsTable)
      .where(eq(organizationsTable.id, id))
    return org
  },

  async loadManyById(ids: string[]) {
    const rows = await conn
      .select()
      .from(organizationsTable)
      .where(inArray(organizationsTable.id, ids))
    return rows
  },

  async create(org: InsertOrganization) {
    const [newOrg] = await conn.insert(organizationsTable).values(org).returning()
    return newOrg
  },

  async update(id: string, org: Partial<InsertOrganization>) {
    const [updatedOrg] = await conn
      .update(organizationsTable)
      .set(org)
      .where(eq(organizationsTable.id, id))
      .returning()
    return updatedOrg
  },

  async listByAgency(agencyOrganizationId: string) {
    return conn
      .select()
      .from(organizationsTable)
      .where(eq(organizationsTable.managedByAgencyId, agencyOrganizationId))
      .orderBy(c => [c.isPlanPaymentActive, c.name])
  },
})
