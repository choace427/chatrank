import { Hono } from 'hono'
import { AppLoadContext } from "@remix-run/cloudflare"
import { loadServerContext } from '@chatrank/api'
import { routeTrpc } from './trpc/trpc'

export const routeServer = async (request: Request, context: AppLoadContext) => {
  const ctx = await loadServerContext(context, request)
  const app = new Hono()
  routeTrpc(app, request, ctx, context)
  return app.fetch(request)
}
