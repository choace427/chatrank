import { createCookie } from "@remix-run/cloudflare";
import { z } from 'zod'
import { createContext, useContext } from 'react'

const cookieName = 'www-user-flags'

const getFlagCookie = () => {
  return createCookie(cookieName, {
    httpOnly: false,
    path: "/",
    sameSite: 'lax',
    secure: false,
  })
};

export const setCookieInClient = (flags: UserFlags) => {
  document.cookie = `${cookieName}=${JSON.stringify(flags)}; path=/; SameSite=None; Secure`
}

export const getSetCookieHeader = async (flags: UserFlags) => {
  const cookie = getFlagCookie()
  return {
    'Set-Cookie': await cookie.serialize(flags)
  }
}

// Keep in sync with util.flags.tsx
export const UserFlags = z.object({
  placeholder: z.boolean().default(false),
})

export type UserFlags = z.infer<typeof UserFlags>

export const defaultFlags = UserFlags.parse({
  placeholder: true,
})

const UserFlagContext = createContext<UserFlags>(defaultFlags)

export const loadFlags = async (request: Request) => {
  const cookie = getFlagCookie()
  const data = await cookie.parse(request.headers.get("Cookie") ?? "")
  try {
    return UserFlags.parse(data)
  } catch (e) {
    return defaultFlags
  }
}

type UserFlagProviderProps = {
  children: React.ReactNode
  flags: UserFlags
}
export const UserFlagProvider = ({ children, flags }: UserFlagProviderProps) => {
  return (
    <UserFlagContext.Provider value={flags}>
      {children}
    </UserFlagContext.Provider>
  )
}

export function useFlag(flag: keyof UserFlags) {
  const context = useContext(UserFlagContext)
  return context[flag]
}
