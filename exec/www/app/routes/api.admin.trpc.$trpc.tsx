import type { ActionFunctionArgs, LoaderFunctionArgs } from '@remix-run/cloudflare';
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { loadServerContext } from '@chatrank/api';
import { adminRouter } from '~/trpc-admin/router';
import { isAdmin } from '~/services/auth/useSession'

export const loader = async (args: LoaderFunctionArgs) => {
  return handleRequest(args);
};

export const action = async (args: ActionFunctionArgs) => {
  return handleRequest(args);
};

const handleRequest = async (args: LoaderFunctionArgs | ActionFunctionArgs) => {
  const context = await loadServerContext(args.context, args.request)
  if (context.auth.session.kind !== 'user') {
    throw new Error("User session not found")
  }
  if (!isAdmin(context.auth.session)) {
    throw new Error("Admin session not found")
  }
  return fetchRequestHandler({
    endpoint: '/api/admin/trpc',
    req: args.request,
    router: adminRouter,
    createContext: () => context,
  });
}
