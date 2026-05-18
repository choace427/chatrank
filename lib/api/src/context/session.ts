import { createCookie, type AppLoadContext } from "@remix-run/cloudflare";
import { getEnv } from "./env";

export type BotSession = { kind: 'bot' } // keeping this here to ensure we type check
export type UserSession = {
  kind: 'user',
  userId: string
  email?: string
  memberships?: { id: string; kind: string }[]
  impersonatedByUserId?: string | null | undefined
}
export type Session = UserSession | BotSession

const SessionConfig = {
  CookieName: 'chatranksession',
  MaxAge: 60 * 60 * 24 * 30, // 30 days
}

const getSessionCookie = (ctx: AppLoadContext, maxAge?: number) => {
  const env = getEnv(ctx)
  return createCookie(SessionConfig.CookieName, {
    httpOnly: false,
    path: "/",
    sameSite: env.tier === 'development' ? 'lax' : 'none',
    secure: env.tier === 'production',
    domain: env.tier === 'production' ? ".chatrank.ai" : undefined, // The leading dot allows all subdomains
    maxAge: maxAge ?? SessionConfig.MaxAge,
    secrets: [getEnv(ctx).secrets.CookieSigningSecret],
  })
};


type SetCookieHeader = {
  "Set-Cookie": string
}
export const getSetCookieHeader = async (
  ctx: AppLoadContext,
  session: Session,
  maxAge?: number
): Promise<SetCookieHeader> => ({
  'Set-Cookie': await getSessionCookie(ctx, maxAge).serialize(session)
})

export const getDeleteCookieHeader = async (
  ctx: AppLoadContext
): Promise<SetCookieHeader> => {
  const cookie = getSessionCookie(ctx)
  // Override the cookie options to expire it immediately
  const expiredCookie = createCookie(SessionConfig.CookieName, {
    ...cookie,
    maxAge: 0,
    expires: new Date(0),
  })
  return {
    'Set-Cookie': await expiredCookie.serialize(null)
  }
}

export const loadSession = (ctx: AppLoadContext, request: Request): Promise<Session> => {
  const cookie = getSessionCookie(ctx)
  return cookie.parse(request.headers.get("Cookie") ?? request.headers.get("X-Chatrank-Cookie") ?? "")
}

export const getBotSession = (): BotSession => ({
  kind: 'bot'
})

export const updateUserSession = async (
  ctx: AppLoadContext,
  updates: Partial<UserSession>,
  request: Request
): Promise<SetCookieHeader> => {
  const session = await loadSession(ctx, request)
  if (!session || session.kind !== 'user') {
    throw new Error("User session not found")
  }
  const updatedSession = { ...session, ...updates } as UserSession
  return getSetCookieHeader(ctx, updatedSession)
}


export type LoggedOutSession = {
  kind: 'loggedOut'
}

export const getLoggedOutSession = (): LoggedOutSession => ({
  kind: 'loggedOut'
})

export type ClientSession = Session | LoggedOutSession

export const loadClientSession = async (
  ctx: AppLoadContext,
  request: Request
): Promise<ClientSession> => {
  const session = await loadSession(ctx, request)
  if (!session) {
    return getLoggedOutSession()
  }
  return session
}
