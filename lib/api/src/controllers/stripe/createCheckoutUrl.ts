import type { AppServerContext } from "../../context"
import { upsertCustomer } from "./upsertCustomer"
import { maybeUpdateSubscription } from "./maybeUpdateSubscription"

type CheckoutArgs = {
  ctx: AppServerContext,
  organizationId: string,
  redirectUrl: string,
  planPriceMetadata: {
    dev: string,
    prod: string,
  },
  referralId?: string,
  user: {
    userId: string,
    email: string,
    name: string,
  },
}

export const createCheckoutUrl = async (args: CheckoutArgs) => {
  const {
    ctx,
    organizationId,
    redirectUrl,
    planPriceMetadata,
    referralId,
    user,
  } = args

  const customer = await upsertCustomer(ctx, organizationId, user)

  const redirectTo = `${ctx.env.config.WWWUrl}/api/billing/stripe/refresh?organizationId=${organizationId}&redirectUrl=${encodeURIComponent(redirectUrl)}`

  const existingSubscription = await maybeUpdateSubscription({
    ctx,
    organizationId,
    planPriceMetadata,
    user,
  })

  if (existingSubscription.action !== 'no-match') {
    return redirectTo
  }

  const checkoutSession = await ctx.services.stripe.checkout.sessions.create({
    customer: customer.id,
    mode: 'subscription',
    allow_promotion_codes: true,    
    metadata: {
      organizationId,
      createdByUser: user.userId,
    },
    client_reference_id: referralId,
    success_url: `${redirectTo}&status=success`,
    cancel_url: `${redirectTo}&status=cancel`,
    line_items: [
      {
        price: ctx.env.tier === 'development' ? planPriceMetadata.dev : planPriceMetadata.prod,
        quantity: 1,
      },
    ],
  })

  return checkoutSession.url
}


