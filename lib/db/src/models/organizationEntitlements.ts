import type { DatabaseConnection, CascadeTable } from '../db'
import { inArray, eq } from 'drizzle-orm';
import { organizationEntitlementsTable, SelectOrganizationEntitlements, InsertOrganizationEntitlements } from '../schema'

const UpdateFrequencies = ['never', 'daily', 'weekly', 'monthly'] as const;
const UpdateFrequenciesSet = new Set([...UpdateFrequencies] as string[]);
export type UpdateFrequency = typeof UpdateFrequencies[number];
const stringToFrequency = (str: string): UpdateFrequency => {
  if (!UpdateFrequenciesSet.has(str)) {
    return 'never'
  }
  return str as UpdateFrequency;
}

export type OrganizationEntitlement = Omit<SelectOrganizationEntitlements, 'rankingPipelineUpdateFrequency'> & { rankingPipelineUpdateFrequency: UpdateFrequency };
export type InsertOrganizationEntitlement = Omit<InsertOrganizationEntitlements, 'rankingPipelineUpdateFrequency'> & { rankingPipelineUpdateFrequency: UpdateFrequency };

const toExternalModel = (entitlement: SelectOrganizationEntitlements): OrganizationEntitlement => ({
  ...entitlement,
  rankingPipelineUpdateFrequency: stringToFrequency(entitlement.rankingPipelineUpdateFrequency),
})

const rowsToExternalModels = (rows: SelectOrganizationEntitlements[]) => rows.map(toExternalModel)

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'organization') {
      conn.delete(organizationEntitlementsTable).where(inArray(organizationEntitlementsTable.organizationId, ids))
    }
  },
  async loadForOrganizationOrUpsert(organizationId: string) {
    const row = rowsToExternalModels(await conn.select().from(organizationEntitlementsTable).where(eq(organizationEntitlementsTable.organizationId, organizationId)))
    return row[0] ? row[0] : this.upsert({ organizationId, rankingPipelineUpdateFrequency: 'never' })
  },
  async loadByUpdateFrequency(frequencies: UpdateFrequency[]) {
    return rowsToExternalModels(await conn.select().from(organizationEntitlementsTable)
      .where(inArray(organizationEntitlementsTable.rankingPipelineUpdateFrequency, frequencies)))
  },
  async upsert(entitlement: InsertOrganizationEntitlements) {
    const value = await conn.insert(organizationEntitlementsTable).values({ ...entitlement }).onConflictDoUpdate({
      target: organizationEntitlementsTable.organizationId,
      set: entitlement,
    }).returning()
    return toExternalModel(value[0])
  },
})
