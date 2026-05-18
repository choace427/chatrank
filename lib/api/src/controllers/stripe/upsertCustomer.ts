import type { AppServerContext } from "../../context"

export const upsertCustomer = async (
  ctx: AppServerContext,
  organizationId: string,
  user: {
    userId: string,
    email: string,
    name: string,
  }
) => {
  const org = await ctx.services.db.organizations.getById(organizationId)
  if (!org) {
    throw new Error(`Invalid organizationId ${organizationId}`)
  }

  if (org.stripeCustomerId) {
    const customer = await ctx.services.stripe.customers.retrieve(org.stripeCustomerId)
    return customer
  }

  const customer = await ctx.services.stripe.customers.create({
    name: org.name,
    email: user.email,
    metadata: {
      organizationId,
      createdByUser: user.userId,
    }
  });

  await ctx.services.db.organizations.update(organizationId, {
    stripeCustomerId: customer.id,
  })

  return customer
}
