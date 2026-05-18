import { AppLoadContext } from '@remix-run/cloudflare'
import { handleEvents } from './routes/stripeWebhook'

export const routeWebhooks = async (request: Request, ctx: AppLoadContext) => {
  const url = new URL(request.url)

  if (url.pathname.startsWith('/webhooks/stripe/events')) {
    return handleEvents(request, ctx)
  }

  return new Response("Not found", { status: 404 })
}
