import { createRequestHandler, type ServerBuild } from "@remix-run/cloudflare";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore This file won’t exist if it hasn’t yet been built
import * as build from "./build/server"; // eslint-disable-line import/no-unresolved
import { getLoadContext } from "./load-context";
import { routeWebhooks } from "./app/rest/webhooks"


// eslint-disable-next-line @typescript-eslint/no-explicit-any
const handleRemixRequest = createRequestHandler(build as any as ServerBuild);

export default {
  async fetch(request, env, ctx) {
    // upgrade http to https unless on localhost
    if (!request.url.startsWith('https') && !request.url.startsWith('http://localhost')) {
      return Response.redirect(`https://${request.headers.get('host')}${request.url}`, 301);
    }

    try {
      const loadContext = getLoadContext({
        request,
        context: {
          cloudflare: {
            // This object matches the return value from Wrangler's
            // `getPlatformProxy` used during development via Remix's
            // `cloudflareDevProxyVitePlugin`:
            // https://developers.cloudflare.com/workers/wrangler/api/#getplatformproxy
            cf: request.cf,
            ctx: {
              waitUntil: ctx.waitUntil.bind(ctx),
              passThroughOnException: ctx.passThroughOnException.bind(ctx),
            },
            caches,
            env,
          },
        },
      });

      const path = new URL(request.url).pathname;
      if (path.startsWith('/webhooks')) {
        return await routeWebhooks(request, loadContext);
      }
      const res = await handleRemixRequest(request, loadContext);
      res.headers.set('Access-Control-Allow-Origin', 'https://app.chatrank.ai');
      res.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.headers.set('Access-Control-Allow-Headers', 'content-type, x-chatrank-service, cookie, authorization, x-chatrank-cookie, trpc-accept');
      res.headers.set('Access-Control-Allow-Credentials', 'true');
      return res
    } catch (error) {
      console.log(error);
      return new Response("An unexpected error occurred", { status: 500 });
    }
  },
} satisfies ExportedHandler<Env>;
