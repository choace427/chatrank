import type { LoaderFunctionArgs } from '@remix-run/cloudflare';
import { impersonate } from '~/controllers/auth/impersonate';
import { controllers, loadServerContext } from '@chatrank/api'


export const loader = async ({ context, params, request }: LoaderFunctionArgs) => {
  const {
    agencyOrganizationId,
    clientOrganizationId,
  } = params
  const searchParams = new URL(request.url).searchParams
  const brandId = searchParams.get('brandId')
  if (!clientOrganizationId || !agencyOrganizationId) {
    throw new Response('Not Found', { status: 404 })
  }

  const ctx = await loadServerContext(context, request)
  await ctx.services.webappCache.checkOrganization(ctx.auth, agencyOrganizationId)
  const agencyUser = await controllers.agencies.upsertAgencyUser(
    ctx,
    agencyOrganizationId,
    clientOrganizationId,
  )
  const redirectUrl = brandId ? `${ctx.env.config.AppUrl}/b/${brandId}` : undefined
  return impersonate(context, request, agencyUser.id, redirectUrl)
};

