// sitemap: ignore
import { LoaderFunctionArgs } from "@remix-run/cloudflare";
import { createSessionHeadersForUser } from '~/controllers/auth'
import { loadServerContext } from '@chatrank/api'


export const loader = async (args: LoaderFunctionArgs) => {
  const ctx = await loadServerContext(args.context, args.request)
  const user = ctx.auth.getUserSessionOrRedirect()
  return new Response('ok', {
    headers: await createSessionHeadersForUser(args.context, args.request, { userId: user.userId }),
  })
}
