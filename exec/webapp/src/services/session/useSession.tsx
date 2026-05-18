import { createContext, useContext, useMemo, useEffect } from "react";
import { type Session, type UserSession, ClientConfig, CachedBrand, CachedOrganization, CachedUser } from "@chatrank/api";
import { useTrpc } from "~/infra/trpc";
import { useParams } from "react-router";
import { filterNonNull } from "@chatrank/util";
import { ImpersonateBar } from "./ImpersonateBar";

const refreshTokenAndReload = () => {
  const host = window.location.hostname === 'localhost' ? 'http://localhost:5560' : 'https://chatrank.ai'
  fetch(`${host}/api/auth/token/refresh`, {
    credentials: 'include',
  })
    .then(() => {
      window.location.reload()
    })
}

export const redirectToLogin = () => {
  const currentPath = window.location.pathname
  if (window.location.hostname === 'localhost') {
    window.location.href = `/login?returnUrl=${encodeURIComponent(currentPath)}`
  } else {
    window.location.href = `https://chatrank.ai/login?returnUrl=${encodeURIComponent(currentPath)}`
  }
}

const BrandOrgContext = createContext<{
  brands: CachedBrand[],
  reloadBrands: () => Promise<void>,
  organizations: CachedOrganization[]
  reloadOrganizations: () => Promise<void>,
  user: CachedUser
} | null>(null)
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


export type LoggedOutSession = {
  kind: 'loggedOut'
}

export const getLoggedOutSession = (): LoggedOutSession => ({
  kind: 'loggedOut'
})

export type ClientSession = Session | LoggedOutSession

const SessionContext = createContext<ClientSession | null>(null);

type SessionProviderProps = {
  children: React.ReactNode;
  loading?: React.ReactNode;
  redirectOnNoSession?: boolean;
};

export const SessionProvider = (props: SessionProviderProps) => {
  const { children, loading, redirectOnNoSession } = props
  const trpc = useTrpc()
  const session = trpc.session.loadSession.useQuery()
  const clientConfig = trpc.session.loadClientConfig.useQuery()
  const brands = trpc.brands.loadAllUserBrands.useQuery()
  const organizations = trpc.organizations.loadAllUserOrganizations.useQuery()
  const user = trpc.users.loadMe.useQuery()
  const organizationsList = useMemo(() => filterNonNull(organizations.data ?? []), [organizations.data])
  const brandsList = useMemo(() => {
    const bs = filterNonNull(brands.data ?? [])
    const orgsSet = new Set(organizationsList.map(o => o.id))
    return bs.filter(b => orgsSet.has(b.organizationId))
  }, [brands.data, organizationsList])

  useEffect(() => {
    if (user.data?.shouldReload) {
      refreshTokenAndReload()
    }
  }, [user.data])

  const isImpersonating = useMemo(() => {
    if (!session.data) {
      return false
    }
    if (session.data.kind === 'user' && session.data.impersonatedByUserId) {
      return true
    }
    return false
  }, [session.data])


  if (!session.data || !user.data || user.data.shouldReload || !clientConfig.data || !brands.data || !organizations.data) {
    return loading ?? null
  }
  if (session.data.kind === 'loggedOut' && redirectOnNoSession) {
    redirectToLogin()
    return null
  }

  return (
    <SessionContext.Provider value={session.data}>
      <BrandOrgContext.Provider value={{
        brands: brandsList,
        organizations: organizationsList,
        user: user.data,
        reloadBrands: async () => {
          await brands.refetch()
        },
        reloadOrganizations: async () => {
          await organizations.refetch()
        },
      }}>
        <ClientConfigProvider config={clientConfig.data}>
          {isImpersonating ? <ImpersonateBar /> : null}
          {children}
        </ClientConfigProvider>
      </BrandOrgContext.Provider>
    </SessionContext.Provider>
  );
};

export const useMe = () => {
  const data = useContext(BrandOrgContext)
  if (!data) {
    throw new Error('useMe must be used within a SessionProvider')
  }
  return data.user
}

export const useAgencyOrganization = () => {
  const { agencyOrganizationId } = useParams()
  if (!agencyOrganizationId) {
    throw new Error('No agencyOrganizationId in params')
  }
  const data = useContext(BrandOrgContext)
  if (!data) {
    throw new Error('useAgencyOrganization must be used within a SessionProvider')
  }
  const org = data.organizations.find(o => o.id === agencyOrganizationId)
  if (!org) {
    throw new Error('No organization found')
  }

  if (!org.isAgency) {
    throw new Error('Organization is not an agency')
  }

  return org
}


export const useNullableBrandAndOrganization = () => {
  const { brandId } = useParams()
  const data = useContext(BrandOrgContext)
  if (!data) {
    throw new Error('useBrandAndOrganization must be used within a SessionProvider')
  }

  const { brands, organizations, reloadBrands, reloadOrganizations } = data

  return useMemo(() => {
    const brand = brands.find(b => b.id === brandId)
    const organization = organizations.find(o => o.id === brand?.organizationId)
    return {
      brand,
      organization,
      brandId: brand?.id,
      organizationId: organization?.id,
      reloadBrands,
      reloadOrganizations,
    }
  }, [brands, organizations, brandId, reloadBrands, reloadOrganizations])
}
export const useBrandAndOrganization = () => {
  const data = useNullableBrandAndOrganization()

  return useMemo(() => {
    const {
      brand,
      organization,
      brandId,
      organizationId,
      reloadBrands,
      reloadOrganizations,
    } = data
    if (!brand || !organization || !brandId || !organizationId) {
      throw new Error('Brand or organization not found')
    }
    return {
      brand,
      organization,
      brandId,
      organizationId,
      reloadBrands,
      reloadOrganizations,
    }
  }, [data])
}

export const useBrands = () => {
  const data = useContext(BrandOrgContext)
  if (!data) {
    throw new Error('useBrands must be used within a SessionProvider')
  }
  return data.brands
}

export const useOrganizations = () => {
  const data = useContext(BrandOrgContext)
  if (!data) {
    throw new Error('useOrganizations must be used within a SessionProvider')
  }
  return data.organizations
}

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
    redirectToLogin()
    return null
  }
  return session
}

export const useUserSessionOrRedirect = (): UserSession => {
  const session = useSession()
  if (session.kind !== 'user') {
    redirectToLogin()
    // stub, doesn't matter as it'll redirect
    return { kind: 'user', userId: '', email: '', memberships: [] }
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

export const useClientOrganizationId = () => {
  const { clientOrganizationId } = useParams()
  if (!clientOrganizationId) {
    throw new Error('No clientOrganizationId in params')
  }
  return clientOrganizationId
}