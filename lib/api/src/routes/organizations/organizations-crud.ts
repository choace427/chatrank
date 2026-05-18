import { t } from '../t'
import { z } from 'zod'
import { isAdmin } from '../../context/sessionUtil';
import { filterNonNull } from '@chatrank/util'

export const loadAllUserOrganizations = t.procedure
  .query(async ({ ctx }) => {
    const user = ctx.auth.getUserSessionOrNoAuth()
    return filterNonNull(await Promise.all(user.memberships?.map(m => ctx.services.webappCache.getOrganization(m.id)) ?? []))
  });

export const loadClientOrganization = t.procedure
  .input(z.object({
    clientOrganizationId: z.string(),
  }))
  .query(async ({ ctx, input }) => {
    ctx.services.webappCache.checkOrganization(ctx.auth, input.clientOrganizationId)
    return ctx.services.webappCache.getOrganization(input.clientOrganizationId)
  })

export const listClientOrganizations = t.procedure
  .input(z.object({
    agencyOrganizationId: z.string(),
  }))
  .query(async ({ ctx, input }) => {
    const user = ctx.auth.getUserSessionOrNoAuth()
    if (!user.memberships?.some(m => m.id === input.agencyOrganizationId)) {
      throw new Error('Unauthorized')
    }
    return ctx.services.readDb.organizations.listByAgency(input.agencyOrganizationId)
  })

export const listClientOrganizationUsers = t.procedure
  .input(z.object({
    organizationId: z.string(),
  }))
  .query(async ({ ctx, input }) => {
    ctx.services.webappCache.checkOrganization(ctx.auth, input.organizationId)
    return ctx.services.readDb.users.listByOrganization(input.organizationId)
  })

export const updateClientOrganization = t.procedure
  .input(z.object({
    organizationId: z.string(),
    name: z.string(),
  }))
  .mutation(async ({ ctx, input }) => {
    const { organizationId, name } = input
    ctx.services.webappCache.checkOrganization(ctx.auth, organizationId)
    await ctx.services.db.organizations.update(organizationId, { name })
    return ctx.services.webappCache.getOrganization(organizationId)
  })

export const createClientOrganization = t.procedure
  .input(z.object({
    name: z.string(),
    agencyOrganizationId: z.string(),
  }))
  .mutation(async ({ ctx, input }) => {
    const { name, agencyOrganizationId } = input
    const user = ctx.auth.getUserSessionOrNoAuth()
    if (!user.memberships?.some(m => m.id === agencyOrganizationId)) {
      throw new Error('Unauthorized')
    }
    const organization = await ctx.services.db.organizations.create({
      name,
      owners: [],
      isAgency: false,
      managedByAgencyId: agencyOrganizationId,
    })
    
    // create brand as well
    await ctx.services.db.brands.create({
      name,
      organizationId: organization.id,
    })
    await ctx.services.webappCache.reloadUser(user.userId)
    await ctx.services.webappCache.reloadOrganization(organization.id)
    return ctx.services.webappCache.getOrganization(organization.id)
  })

export const createOrganization = t.procedure
  .input(z.object({
    name: z.string(),
    isAgency: z.boolean().default(false),
    plan: z.string().optional(),
  }))
  .mutation(async ({ ctx, input }) => {
    const { name, isAgency, plan } = input
    const user = ctx.auth.getUserSessionOrNoAuth()
    const existingOrgs = user.memberships?.length ?? 0
    if (existingOrgs > 10 && !isAdmin(user)) {
      throw new Error('You have reached the maximum number of organizations')
    }
    const existing = await ctx.services.db.users.getById(user.userId)
    if (!existing) {
      throw new Error('User not found')
    }
    const organization = await ctx.services.db.organizations.create({
      name,
      owners: [user.userId],
      isAgency,
      plan,
    })
    await ctx.services.db.users.update(user.userId, {
      memberships: [...(existing.memberships ?? []), { id: organization.id, kind: 'owner' }],
    })
    await ctx.services.webappCache.reloadOrganization(organization.id)
    await ctx.services.webappCache.reloadUser(user.userId)
    const org = await ctx.services.webappCache.getOrganization(organization.id)
    if (!org) {
      throw new Error('Organization not created')
    }
    return org
  })

export const updateOrganizationPlan = t.procedure
  .input(z.object({
    organizationId: z.string(),
    plan: z.string(),
  }))
  .mutation(async ({ ctx, input }) => {
    const { organizationId, plan } = input
    ctx.services.webappCache.checkOrganization(ctx.auth, organizationId)
    await ctx.services.db.organizations.update(organizationId, { plan, isPlanPaymentActive: false })
    return ctx.services.webappCache.getOrganization(organizationId)
  })