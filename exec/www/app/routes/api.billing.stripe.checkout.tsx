import { LoaderFunctionArgs } from "@remix-run/cloudflare";
import { loadServerContext, controllers } from "@chatrank/api";
import { getPlanByPriceId, planMetadata } from '@chatrank/pricing'
import { redirect } from "@remix-run/cloudflare";
import { z } from 'zod'

const schema = z.object({
  successUrl: z.string(),
  organizationId: z.string(),
  plan: z.enum(['inactive', 'core', 'plus', 'pro']),
})

export const loader = async (args: LoaderFunctionArgs) => {
  const { request } = args
  const searchParams = new URL(request.url).searchParams
  const ctx = await loadServerContext(args.context, request)
  const userSession = ctx.auth.getUserSessionOrRedirect()
  const user = await ctx.services.db.users.getById(userSession.userId)

  const requestParams = schema.parse({
    successUrl: searchParams.get('successUrl'),
    organizationId: searchParams.get('organizationId'),
    plan: searchParams.get('plan'),
  })

  if (!user.memberships?.some(m => m.id === requestParams.organizationId)) {
    throw new Error('User is not a member of this organization')
  }

  const referral = await ctx.services.db.rewardfulReferrals.loadByUserId(user.id)
  const plan = requestParams.plan
  if (!plan) {
    throw new Error('Invalid plan')
  }
  const meta = planMetadata[plan]

  const checkoutSession = await controllers.stripe.createCheckoutUrl({
    ctx,
    organizationId: requestParams.organizationId,
    redirectUrl: requestParams.successUrl,
    planPriceMetadata: {
      dev: meta.stripe.priceId.dev,
      prod: meta.stripe.priceId.prod,
    },
    referralId: referral?.referralId,
    user: {
      userId: user.id,
      email: user.email,
      name: user.name,
    }
  })
  if (!checkoutSession) {
    throw new Error('Failed to create checkout session')
  }
  return redirect(checkoutSession)
}
