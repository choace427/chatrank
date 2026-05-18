import { createTRPCClient, httpBatchLink } from '@trpc/client';
import { createTRPCReact } from '@trpc/react-query';
import type { AdminRouter } from '../trpc-admin/router';

export const trpcApi = createTRPCClient<AdminRouter>({
  links: [
    httpBatchLink({
      url: '/api/admin/trpc',
    }),
  ],
});
 
export const trpc = createTRPCReact<AdminRouter>();
