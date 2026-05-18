import './App.css'
import { QueryProviders } from './infra/QueryProviders'
import { IconoirProvider } from 'iconoir-react'
import { Animation } from '@chatrank/ui-kit'
import { SessionProvider } from './services/session/useSession'
import { GlobalLoading } from './pages/common/GlobalLoading'
import { TRPCProvider, trpc } from './infra/trpc'
import { BrowserRouter } from 'react-router'
import { Router } from './Router'
import { UiKitConfiguration } from '@chatrank/ui-kit'
import { Tracking } from './infra/tracking-analytics/Tracking'

function App() {
  return (
    <QueryProviders>
      <Animation.EagerLottieLoader />
      <IconoirProvider
        iconProps={{
          strokeWidth: '0.125em',
        }}
      >
        <TRPCProvider trpc={trpc}>
          <SessionProvider
            loading={<GlobalLoading />}
            redirectOnNoSession
          >
            <BrowserRouter>
              <UiKitConfiguration>
                <Tracking>
                  <Router />
                </Tracking>
              </UiKitConfiguration>
            </BrowserRouter>
          </SessionProvider>
        </TRPCProvider>
      </IconoirProvider>
    </QueryProviders>
  )
}

export default App
