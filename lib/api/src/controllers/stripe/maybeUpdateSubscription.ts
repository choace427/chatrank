import type { AppServerContext } from "../../context"
import { upsertCustomer } from "./upsertCustomer"
import Stripe from "stripe"

type UpdateSubscriptionArgs = {
  ctx: AppServerContext
  organizationId: string
  planPriceMetadata: {
    dev: string
    prod: string
  }
  user: {
    userId: string
    email: string
    name: string
  }
}

type ReturnType = {
  action: 'no-match' | 'update' | 'no-change'
  subscription?: Stripe.Subscription
}

export const maybeUpdateSubscription = async (args: UpdateSubscriptionArgs): Promise<ReturnType> => {
  const { ctx, organizationId, planPriceMetadata, user } = args

  // Get or create customer
  const customer = await upsertCustomer(ctx, organizationId, user)

  // List active subscriptions for the customer
  const subscriptions = await ctx.services.stripe.subscriptions.list({
    customer: customer.id,
    status: 'active',
    limit: 1,
  })

  // If no active subscription, return null
  if (subscriptions.data.length === 0) {
    return {
      action: 'no-match',
    }
  }

  const subscription = subscriptions.data[0]
  const priceId = ctx.env.tier === 'development' ? planPriceMetadata.dev : planPriceMetadata.prod

  // If the subscription is already on the desired price, return it
  if (subscription.items.data[0].price.id === priceId) {
    return {
      action: 'no-change',
      subscription,
    }
  }

  // Update the subscription to use the new price
  const updatedSubscription = await ctx.services.stripe.subscriptions.update(subscription.id, {
    items: [{
      id: subscription.items.data[0].id,
      price: priceId,
    }],
    metadata: {
      organizationId,
      updatedByUser: user.userId,
      lastUpdated: new Date().toISOString(),
    },
    proration_behavior: 'create_prorations',
  })

  return {
    action: 'update',
    subscription: updatedSubscription,
  }
}