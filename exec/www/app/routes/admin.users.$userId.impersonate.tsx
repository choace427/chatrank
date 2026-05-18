import type { LoaderFunctionArgs } from '@remix-run/cloudflare';
import { impersonate } from '~/controllers/auth/impersonate';
import { loadServerContext } from '@chatrank/api'
import { isAdmin } from '@chatrank/api'

export const loader = async ({ context, params, request }: LoaderFunctionArgs) => {
  if (!params.userId) {
    throw new Response('Not Found', { status: 404 })
  }
  const ctx = await loadServerContext(context, request)
  const currentUser = ctx.auth.getUserSessionOrRedirect()
  if (!isAdmin(currentUser)) {
    return new Response('Unauthorized', { status: 401 })
  }
  return impersonate(context, request, params.userId)
};

