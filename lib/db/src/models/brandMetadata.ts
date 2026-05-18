import type { DatabaseConnection, CascadeTable } from '../db'
import { eq, inArray } from 'drizzle-orm';
import { brandMetadataTable, type InsertBrandMetadata } from '../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade(tableDeleted: CascadeTable, ids: string[]) {
    if (tableDeleted === 'brand') {
      conn.delete(brandMetadataTable).where(inArray(brandMetadataTable.brandId, ids))
    }
  },
  async loadByBrandId(id: string) {
    const [brand] = await conn.select().from(brandMetadataTable).where(eq(brandMetadataTable.brandId, id))
    return brand
  },
  async create(brand: InsertBrandMetadata) {
    const [newBrand] = await conn.insert(brandMetadataTable).values(brand).returning()
    return newBrand
  },
  async update(brandId: string, brand: Partial<InsertBrandMetadata>) {
    const [updatedBrand] = await conn.update(brandMetadataTable).set(brand).where(eq(brandMetadataTable.brandId, brandId)).returning()
    return updatedBrand
  }
})
