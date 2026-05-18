import { createContext, useContext } from "react";
import {
  type UserSession,
  type LoggedOutSession,
  type ClientSession,
  loadClientSession,
  getLoggedOutSession,
  type ClientConfig,
} from "@chatrank/api";

export { LoggedOutSession, getLoggedOutSession, ClientSession, loadClientSession }

const SessionContext = createContext<ClientSession | null>(null);

type SessionProviderProps = {
  session: ClientSession;
  children: React.ReactNode;
};

export const SessionProvider = (props: SessionProviderProps) => {
  const { session, children } = props
  return (
    <SessionContext.Provider value={session}>
      {children}
    </SessionContext.Provider>
  );
};

export const useSession = () => {
  const session = useContext(SessionContext);
  if (session === null) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return session;
};

export const useUserSession = (): UserSession | null => {
  const session = useSession()
  if (session.kind !== 'user') {
    return null
  }
  return session
}

export const useIsLoggedIn = () => {
  const session = useSession()
  return session.kind !== 'loggedOut'
}

export const isAdmin = (session: ClientSession): boolean => {
  return session.kind === 'user' && !!session.email?.includes('chatrank.ai')
}

export const useIsAdmin = () => {
  return isAdmin(useSession())
}

const ClientConfigContext = createContext<ClientConfig | null>(null)
export const ClientConfigProvider = ({ children, config }: { children: React.ReactNode, config: ClientConfig }) => {
  return <ClientConfigContext.Provider value={config}>{children}</ClientConfigContext.Provider>
}

export const useClientConfig = () => {
  const context = useContext(ClientConfigContext)
  if (!context) {
    throw new Error('useClientConfig must be used within a ClientConfigProvider')
  }
  return context
}
