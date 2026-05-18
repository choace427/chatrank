import { MessageBatch } from "@cloudflare/workers-types";
import type { Env } from "~/context/env"
import { z } from 'zod'
import { controllers, loadServerContext } from "@chatrank/api";

const StripeSyncMessage = z.object({
  organizationId: z.string(),
})


export class StripeSyncConsumer {
  static async handle(batch: MessageBatch, env: Env) {
    const ctx = await loadServerContext({ cloudflare: { env } }, 'service-context')
    console.log('Starting StripeSyncConsumer.handle', batch.messages.length)

    for (const message of batch.messages) {
      const { organizationId } = StripeSyncMessage.parse(message.body)
      console.log('Processing message for stripe update', organizationId)
      const org = await ctx.services.db.organizations.getById(organizationId)
      if (!org) {
        console.error('Organization not found', organizationId)
        continue
      }

      const { stripeCustomerId } = org

      if (!stripeCustomerId) {
        console.log('No stripe customer id for', org.name)
        continue
      }

      if (!org.autoSyncBillingStatus) {
        console.log('Not autoSyncBillingStatus for', org.name)
        continue
      }

      await controllers.stripe.reload(ctx, org.id)
    }

    console.log('Finished StripeSyncConsumer.handle', batch.messages.length)
  }

  static async trigger(env: Env, organizationId: string) {
    await env.QUEUE_PRODUCER__BILLING_STRIPE_SYNC.send({
      organizationId,
    })
  }

  static async triggerAll(env: Env) {
    console.log('Starting StripeSyncConsumer.triggerAll')
    const ctx = await loadServerContext({ cloudflare: { env } }, 'service-context')
    const orgs = await ctx.services.db.organizations.listWithStripeCustomerId()
    console.log('Found', orgs.length, 'organizations with stripe customer id')
    for (const org of orgs) {
      await StripeSyncConsumer.trigger(env, org.id)
    }
    console.log('Finished StripeSyncConsumer.triggerAll')
  }
}