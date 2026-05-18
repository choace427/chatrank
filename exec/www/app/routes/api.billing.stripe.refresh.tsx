import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/cloudflare";
import { loadServerContext, controllers } from "@chatrank/api";
import { redirect } from "@remix-run/cloudflare";
import { z } from 'zod'

const schema = z.object({
  organizationId: z.string(),
  redirectUrl: z.string(),
  status: z.string().nullable().optional(),
})

const addSearchParams = (url: string, params: Record<string, string | undefined | null>) => {
  const urlObj = new URL(url)
  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      urlObj.searchParams.set(key, value)
    }
  })
  return urlObj.toString()
}

const handleRequest = async (args: LoaderFunctionArgs | ActionFunctionArgs) => {
  const ctx = await loadServerContext(args.context, args.request)
  const session = ctx.auth.getUserSessionOrRedirect()
  const searchParams = new URL(args.request.url).searchParams
  const requestParams = schema.parse({
    organizationId: searchParams.get('organizationId'),
    redirectUrl: searchParams.get('redirectUrl'),
    status: searchParams.get('status'),
  })
  const user = await ctx.services.db.users.getById(session.userId)

  if (!user.memberships?.some(m => m.id === requestParams.organizationId)) {
    throw new Error('User is not a member of this organization')
  }

  await controllers.stripe.reload(ctx, requestParams.organizationId)
  return redirect(addSearchParams(requestParams.redirectUrl, {
    organizationId: requestParams.organizationId,
    status: requestParams.status,
  }))
}

export const loader = async (args: LoaderFunctionArgs) => {
  return handleRequest(args)
}

export const action = async (args: ActionFunctionArgs) => {
  return handleRequest(args)
}
