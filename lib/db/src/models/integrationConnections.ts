import type { DatabaseConnection } from '../db'
import { eq, and } from 'drizzle-orm';
import { integrationConnectionsTable, InsertIntegrationConnection as DBInsertIntegrationConnection, SelectIntegrationConnection as DBSelectIntegrationConnection } from '../schema'
import { CascadeTable } from '../db'
import { z } from 'zod'
import { inArray } from 'drizzle-orm';

type IntegrationKey = 'GoogleTracking'

const GoogleIntegration = z.object({
  kind: z.literal('GoogleTracking'),
  data: z.object({
    propertyId: z.string(),
    token: z.object({
      accessToken: z.string(),
      expiresAt: z.number(),
      refreshToken: z.string(),
      scope: z.string(),
      tokenType: z.string(),
    }),
  })
})

const PlaceholderIntegration = z.object({
  kind: z.literal('Placeholder'),
  data: z.object({
    noop: z.string(),
  })
})

const IntegrationData = z.discriminatedUnion('kind', [GoogleIntegration, PlaceholderIntegration])
type IntegrationData = z.infer<typeof IntegrationData>

type InsertIntegrationConnection = Omit<DBInsertIntegrationConnection, 'created' | 'updated' | 'id' | 'data'> & { data: IntegrationData }
type SelectIntegrationConnection = DBSelectIntegrationConnection & { data: IntegrationData }

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'brand') {
      conn.delete(integrationConnectionsTable).where(inArray(integrationConnectionsTable.brandId, ids))
    }
    if (tableDeleted === 'organization') {
      conn.delete(integrationConnectionsTable).where(inArray(integrationConnectionsTable.organizationId, ids))
    }
  },
  async upsertByIntegrationAndBrandId(integrationKey: IntegrationKey, brandId: string, integrationData: InsertIntegrationConnection) {
    const [integration] = await conn.select().from(integrationConnectionsTable).where(and(eq(integrationConnectionsTable.integrationKey, integrationKey), eq(integrationConnectionsTable.brandId, brandId)))
    if (integration) {
      await conn.update(integrationConnectionsTable).set(integrationData).where(eq(integrationConnectionsTable.id, integration.id))
    } else {
      await conn.insert(integrationConnectionsTable).values({
        ...integrationData,
        brandId,
        integrationKey,
      })
    }
  },
  async updateToken(integrationKey: IntegrationKey, brandId: string, token: string, expiresAt: number) {
    const [integration] = await conn.select().from(integrationConnectionsTable).where(and(eq(integrationConnectionsTable.integrationKey, integrationKey), eq(integrationConnectionsTable.brandId, brandId)))
    if (!integration) {
      throw new Error('Integration not found')
    }
    const data = IntegrationData.safeParse(integration.data)
    if (!data.success) {
      throw new Error('Invalid integration data')
    }
    const oldMeta = data.data
    if (oldMeta.kind !== 'GoogleTracking') {
      throw new Error('Invalid integration data')
    }
    await conn.update(integrationConnectionsTable).set({
      'data': {
        ...oldMeta,
        data: {
          ...oldMeta.data,
          token: {
            ...oldMeta.data.token,
            accessToken: token,
            expiresAt,
          },
        },
      },
    }).where(eq(integrationConnectionsTable.id, integration.id))
  },
  async getIntegrationConnection(integrationKey: IntegrationKey, brandId: string): Promise<SelectIntegrationConnection | null> {
    const [integration] = await conn.select().from(integrationConnectionsTable).where(and(eq(integrationConnectionsTable.integrationKey, integrationKey), eq(integrationConnectionsTable.brandId, brandId)))
    if (!integration) {
      return null
    }
    const data = IntegrationData.safeParse(integration.data)
    if (!data.success) {
      console.error('Invalid integration data', integration.data, data.error)
      // await conn.delete(integrationConnectionsTable).where(eq(integrationConnectionsTable.id, integration.id))
      return null
    }
    return {
      ...integration,
      data: data.data,
    }
  },
})
