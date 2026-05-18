import { useState } from 'react';

import { type MetaFunction, type LoaderFunctionArgs, redirect } from '@remix-run/cloudflare';
import { useLoaderData } from '@remix-run/react';
import { AdminPage } from '~/pages/admin/AdminPage'
import { buildMeta } from '~/util/buildMeta';
import { isAdmin } from '~/services/auth/useSession'
import { loadServerContext } from '@chatrank/api'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { admin } from '~/trpc-client';

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "Admin",
  });
};

export const loader = async (args: LoaderFunctionArgs) => {
  const ctx = await loadServerContext(args.context, args.request)
  const session = ctx.auth.getUserSessionOrRedirect()
  if (!isAdmin(session)) {
    throw redirect('/')
  }
  return {}
}

export default function Index() {
  useLoaderData<typeof loader>()
  const [queryClient] = useState(() => new QueryClient());
  const [trpcClient] = useState(() =>
    admin.trpc.createClient({
      links: [
        httpBatchLink({
          url: '/api/admin/trpc',
        }),
      ],
    }),
  );
  return (
    <admin.trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <AdminPage />
      </QueryClientProvider>
    </admin.trpc.Provider>
  );
}

