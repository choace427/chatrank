import type { AppServerContext } from '../../context'

import { getPlanByPriceId } from '@chatrank/pricing'

export const reload = async (
  ctx: AppServerContext,
  organizationId: string,
) => {
  const org = await ctx.services.db.organizations.getById(organizationId)
  if (!org) {
    throw new Error(`Invalid organizationId ${organizationId}`)
  }
  const customerId = org.stripeCustomerId
  if (!customerId) {
    throw new Error(`No Stripe customer ID for organization ${organizationId}`)
  }
  const subscriptions = await ctx.services.stripe.subscriptions.list({
    customer: customerId,
    limit: 1,
    status: "all",
    expand: ["data.default_payment_method"],
  });

  if (subscriptions.data.length === 0) {
    const subData = { kind: 'none' } as const
    await ctx.services.db.organizations.update(organizationId, {
      stripeSubscriptionState: subData,
    })
    return subData
  }

  // If a user can have multiple subscriptions, that's your problem
  const subscription = subscriptions.data[0];

  // Store complete subscription state
  const subData = {
    kind: 'subscription',
    subscriptionId: subscription.id,
    status: subscription.status,
    priceId: subscription.items.data[0].price.id,
    // currentPeriodEnd: subscription.current_period_end,
    // currentPeriodStart: subscription.current_period_start,
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    paymentMethod:
      subscription.default_payment_method &&
      typeof subscription.default_payment_method !== "string"
        ? {
            brand: subscription.default_payment_method.card?.brand ?? null,
            last4: subscription.default_payment_method.card?.last4 ?? null,
          }
        : null,
  } as const

  const plan = getPlanByPriceId(subscription.items.data[0].price.id)

  // Update plan status
  await ctx.services.db.organizations.update(organizationId, {
    stripeSubscriptionState: subData,
    plan: plan === 'inactive' ? null : plan,
    isPlanPaymentActive: subscription.status === 'active' || subscription.status === 'trialing',
  })

  // update entitlements
  await ctx.services.db.organizationEntitlements.upsert({
    organizationId,
    rankingPipelineUpdateFrequency: {
      core: 'weekly',
      plus: 'weekly',
      pro: 'daily',
      inactive: 'never',
    }[plan ?? 'inactive']
  })

  await ctx.services.stripe.customers.update(org.stripeCustomerId!, {
    name: org.name,
    metadata: {
      plan,
      organizationId,
      lastSyncedAt: new Date().toISOString(),
    }
  })

  return subData;
}