import { DatabaseConnection } from '../db'
import { eq, inArray, sql, desc, and } from 'drizzle-orm'
import { usersTable } from '../schema'
import type { InsertUser } from '../schema'

export const connect = (conn: DatabaseConnection) => ({
  cascade: () => {
    // noop, root table
  },
  async list() {
    return conn.select().from(usersTable).orderBy(desc(usersTable.created))
  },
  async getByEmail(email: string) {
    const [user] = await conn
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
    return user
  },

  async getById(id: string) {
    const [user] = await conn
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, id))
    return user
  },

  async loadManyById(ids: string[]) {
    return conn
      .select()
      .from(usersTable)
      .where(inArray(usersTable.id, ids))
  },

  async getByOrganization(organizationId: string) {
    return conn
      .select()
      .from(usersTable)
      .where(sql`${usersTable.memberships}::jsonb @> jsonb_build_array(jsonb_build_object('id', ${organizationId}::text))`)
  },

  async create(user: InsertUser) {
    const [newUser] = await conn.insert(usersTable).values(user).returning()
    return newUser
  },

  async update(id: string, user: Partial<InsertUser>) {
    const [updatedUser] = await conn
      .update(usersTable)
      .set(user)
      .where(eq(usersTable.id, id))
      .returning()
    return updatedUser
  },

  async listByOrganization(organizationId: string) {
    return conn
      .select()
      .from(usersTable)
      .where(sql`${usersTable.memberships}::jsonb @> jsonb_build_array(jsonb_build_object('id', ${organizationId}::text))`)
  },

  async upsertAgencyUser(clientOrganizationId: string, organizationData: {
    name: string,
    email: string,
    avatarUrl: string | null,
  }) {
    const [user] = await conn
      .select()
      .from(usersTable)
      .where(and(
        eq(usersTable.isAgencyAccessUser, true),
        sql`${usersTable.memberships}::jsonb @> jsonb_build_array(jsonb_build_object('id', ${clientOrganizationId}::text))`
      ))
      .limit(1)
    if (!user) {
      return await this.create({
        email: organizationData.email,
        name: organizationData.name,
        avatarUrl: organizationData.avatarUrl,
        isAgencyAccessUser: true,
        memberships: [{ id: clientOrganizationId, kind: 'agency' }],
      })
    }

    if (user.name !== organizationData.name || user.email !== organizationData.email || user.avatarUrl !== organizationData.avatarUrl) {
      return await this.update(user.id, {
        name: organizationData.name,
        email: organizationData.email,
        avatarUrl: organizationData.avatarUrl,
      })
    }

    return user
  },
})
