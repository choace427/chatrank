import type { DatabaseConnection, CascadeTable } from '../db'
import { desc, eq, inArray } from 'drizzle-orm';
import { brandsTable, type InsertBrand } from '../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'organization') {
      conn.delete(brandsTable).where(inArray(brandsTable.organizationId, ids))
    }
  },
  list(filter: { organizationIds: string[] }) {
    return conn
      .select()
      .from(brandsTable)
      .where(inArray(brandsTable.organizationId, filter.organizationIds))
      .orderBy(desc(brandsTable.created))
  },
  async listAllIds() {
    const data = await conn
      .select({ id: brandsTable.id })
      .from(brandsTable)
      .orderBy(desc(brandsTable.created))
    return data.map(r => r.id)
  },
  async listAllIdsByOrganizations(organizationIds: string[]) {
    const data = await conn
      .select({ id: brandsTable.id })
      .from(brandsTable)
      .where(inArray(brandsTable.organizationId, organizationIds))
      .orderBy(desc(brandsTable.created))
    return data.map(r => r.id)
  },
  async update(id: string, brand: Partial<InsertBrand>) {
    await conn.update(brandsTable).set(brand).where(eq(brandsTable.id, id))
  },
  async loadById(id: string) {
    const [brand] = await conn.select().from(brandsTable).where(eq(brandsTable.id, id))
    if (!brand) {
      throw new Error(`Brand not found: ${id}`)
    }
    return brand
  },
  async create(brand: InsertBrand) {
    const [newBrand] = await conn.insert(brandsTable).values(brand).returning()
    return newBrand
  },
  async delete(id: string) {
    await conn.delete(brandsTable).where(eq(brandsTable.id, id))
  },
  async getByDomain(domain: string) {
    const [brand] = await conn.select().from(brandsTable).where(eq(brandsTable.domain, domain))
    return brand
  },
  listByOrganization(organizationId: string) {
    return conn.select().from(brandsTable).where(eq(brandsTable.organizationId, organizationId)).orderBy(desc(brandsTable.created))
  }
})
