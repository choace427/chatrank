import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import type { AppServerContext } from '@chatrank/api';
import { appRouter } from '@chatrank/api/src/router';
import type { Hono } from 'hono'
import type { AppLoadContext } from '@remix-run/cloudflare'

export const routeTrpc = async (app: Hono, request: Request, ctx: AppServerContext, cloudflareContext: AppLoadContext) => {
  app.options('/_api/trpc/:trpc', (c) => {
    c.header('Access-Control-Allow-Origin', 'https://app.chatrank.ai');
    c.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    c.header('Access-Control-Allow-Headers', 'content-type, x-chatrank-service, cookie, authorization, x-chatrank-cookie, trpc-accept');
    return c.text('')
  })
  app.all('/_api/trpc/:trpc', async (c) => {
    if (ctx.auth.session.kind !== 'user') {
      throw new Error("User session not found")
    }
    try {
      const ret = await fetchRequestHandler({
        endpoint: '/_api/trpc',
        req: request,
        router: appRouter,
        createContext: () => ({ ...ctx, request, cloudflareContext }),
      });

      c.header('Access-Control-Allow-Origin', 'https://app.chatrank.ai');
      c.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      c.header('Access-Control-Allow-Headers', 'content-type, x-chatrank-service, cookie, authorization, x-chatrank-cookie, trpc-accept');
      ret.headers.set('Access-Control-Allow-Origin', 'https://app.chatrank.ai');
      ret.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      ret.headers.set('Access-Control-Allow-Headers', 'content-type, x-chatrank-service, cookie, authorization, x-chatrank-cookie, trpc-accept');
      
      return ret;
    } catch (error) {
      console.error(`Uncaught error in API request: ${error}`)
      return new Response(JSON.stringify({ error: (error instanceof Error && 'message' in error) ? error.message : error }), {
        headers: {
          'Content-Type': 'application/json',
        },
        status: 500,
      })
    }
  })
}
