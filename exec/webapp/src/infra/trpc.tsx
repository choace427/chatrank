import { createContext, useContext } from 'react'
import { createTRPCClient, httpBatchStreamLink } from '@trpc/client';
import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '@chatrank/api';

const isLocal = typeof window !== 'undefined' && window.location.hostname.includes('localhost');

export const trpcUrl = isLocal ? '/_api/trpc' : 'https://chatrank.ai/_api/trpc';
export const trpcCookie = typeof document !== 'undefined' ? document.cookie : ''
export const hasSession = trpcCookie.includes('chatranksession=')
export const trpcHeaders = {
  'Cookie': trpcCookie,
  'X-Chatrank-Cookie': trpcCookie,
  'X-Chatrank-Service': 'webapp'
}

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
export const trpcApi = createTRPCClient<AppRouter>({
  links: [
    httpBatchStreamLink({
      url: trpcUrl,
      headers: trpcHeaders
    }),
  ],
});

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
export const trpc = createTRPCReact<AppRouter>();

export const trpcProvider = createContext<typeof trpc | null>(null)
export const TRPCProvider = (props: { children: React.ReactNode, trpc: typeof trpc }) => {
  return (
    <trpcProvider.Provider value={props.trpc}>
      {props.children}
    </trpcProvider.Provider>
  )
}
export const useTrpc = () => {
  const t = useContext(trpcProvider)
  if (!t) {
    throw new Error('useTrpc must be used within a TRPCProvider')
  }
  return t
}
