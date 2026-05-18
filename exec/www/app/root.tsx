import { useMemo } from 'react'
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import { IconoirProvider } from 'iconoir-react'
import { Link } from '@remix-run/react'
import { styled } from '@chatrank/styled'

import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
  useRouteError,
  useParams,
} from "@remix-run/react";
import type { LinksFunction, LoaderFunctionArgs } from "@remix-run/cloudflare";
import { ErrorRouter } from '~/pages/errors/ErrorRouter'
import { PosthogInit } from '@chatrank/tracking'
import { Animation, UiKitConfiguration } from '@chatrank/ui-kit'

import "./root.css";
import { TrackingScripts } from '~/services/clientTracking/scripts'
import { SessionProvider, loadClientSession, getLoggedOutSession, type ClientSession } from '~/services/auth/useSession'
import { loadFlags, UserFlagProvider, UserFlags, defaultFlags } from '~/services/flags/useFlags'

export const links: LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: 'icon', type: 'image/png', href: '/favicon-96x96.png', sizes: '96x96' },
  { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg?v2' },
  { rel: 'shortcut icon', href: '/favicon.ico' },
  { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
  { rel: 'manifest', href: '/site.webmanifest' },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

type LoaderData = {
  session: ClientSession
  flags: UserFlags
}

export const loader = async (args: LoaderFunctionArgs): Promise<LoaderData> => {
  const [
    session,
    flags,
  ] = await Promise.all([
    loadClientSession(args.context, args.request),
    loadFlags(args.request),
  ])
  return {
    session,
    flags,
  }
}

const queryClient = new QueryClient()

const HtmlBody = styled.body('min-h-dvh w-full overflow-x-hidden text-black/80 bg-white')

export function Layout({ children }: { children: React.ReactNode }) {
  const error = useRouteError()
  let session: ClientSession = getLoggedOutSession()
  let flags: UserFlags = defaultFlags
  const { organizationId } = useParams() 
  if (!error) {
    const data = useLoaderData<typeof loader>()
    session = data.session
    flags = data.flags
  }

  const userSession = session.kind === 'user' ? session : undefined

  const identifiers = useMemo(() => {
    if (!userSession) return undefined
    return {
      email: userSession.email,
      organizationId: organizationId ?? userSession.memberships?.[0]?.id,
    }
  }, [organizationId, userSession?.email])
  return (
    <html lang="en" className="min-h-dvh w-full overflow-x-hidden" data-supports-darkmode={false}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <HtmlBody>
        <PosthogInit
          userId={session.kind === 'user' ? session.userId : undefined}
          identifiers={identifiers}
        />
        <UserFlagProvider flags={flags}>
          <QueryClientProvider client={queryClient}>
            <TrackingScripts>
              <SessionProvider session={session}>
                <UiKitConfiguration LinkComponent={Link}>
                  <ErrorRouter />
                  <Animation.EagerLottieLoader />
                  <IconoirProvider
                    iconProps={{
                      strokeWidth: '0.125em',
                    }}
                  >
                    {!error && children}
                  </IconoirProvider>
                </UiKitConfiguration>
              </SessionProvider>
            </TrackingScripts>
          </QueryClientProvider>
        </UserFlagProvider>
        <ScrollRestoration />
        <Scripts />
      </HtmlBody>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}
