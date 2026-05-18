import { z } from 'zod'
import { StripeSubscriptionState } from '@chatrank/db'
import { plans } from '@chatrank/pricing'

export const CachedBrand = z.object({
  id: z.string(),
  organizationId: z.string(),
  name: z.string(),
  domain: z.string().nullable(),
  imageUri: z.string().nullable(),
  currentSnapshotDate: z.string().nullable(),
})

export type CachedBrand = z.infer<typeof CachedBrand>

export const CachedOrganization = z.object({
  id: z.string(),
  name: z.string(),
  plan: z.enum(plans).nullable(),
  isPlanPaymentActive: z.boolean(),
  isAgency: z.boolean(),
  autoSyncBillingStatus: z.boolean(),
  managedByAgencyId: z.string().nullable(),
  owners: z.array(z.string()),
  stripeCustomerId: z.string().nullable(),
  created: z.number(),
  updated: z.number(),
  stripeSubscriptionState: StripeSubscriptionState,
})

export type CachedOrganization = z.infer<typeof CachedOrganization>

export const CachedUser = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  avatarUrl: z.string().nullable(),
  role: z.string(),
  memberships: z.array(z.object({ id: z.string(), kind: z.string() })),
})

export type CachedUser = z.infer<typeof CachedUser>

export const CachedOtherBrandMetadata = z.object({ 
  isAmbiguous: z.boolean(),
  isUnknown: z.boolean(),
  url: z.string().optional().nullable(),
  title: z.string().nullable().optional(),
  icon: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
})

export type CachedOtherBrandMetadata = z.infer<typeof CachedOtherBrandMetadata>
