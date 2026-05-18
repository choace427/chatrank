import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchStreamLink } from '@trpc/client';
import { useState } from 'react';
import { trpc, trpcHeaders, trpcUrl, hasSession } from './trpc';
import { redirectToLogin } from '../services/session/useSession';

type Props = {
  children: React.ReactNode
}

export const QueryProviders = ({ children }: Props) => {
  if (!hasSession) {
    redirectToLogin()
  }
  const [queryClient] = useState(() => new QueryClient());
  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [
        httpBatchStreamLink({
          url: trpcUrl,
          headers: trpcHeaders
        }),
      ],
    }),
  );
  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </trpc.Provider>
  );
}
