import { createParams } from '~/util/searchParams'
type Options = {
  clientId: string;
  redirectTo: string;
  scopes?: string[];
  responseType?: string;
  state?: string;
  accessType?: string;
  prompt?: string;
}

export const scopes = {
  email: 'https://www.googleapis.com/auth/userinfo.email',
  profile: 'https://www.googleapis.com/auth/userinfo.profile',
  analytics: 'https://www.googleapis.com/auth/analytics.readonly',
  searchConsole: 'https://www.googleapis.com/auth/webmasters.readonly',
}

export const getRedirectUrl = (options: Options) => {
  const params = createParams({
    client_id: options.clientId,
    redirect_uri: options.redirectTo,
    response_type: options.responseType ?? 'code',
    scope: ([scopes.email, scopes.profile, ...(options.scopes ?? [])]).join(' '),
    state: options.state ?? 'name=value',
    access_type: options.accessType ?? 'online',
    prompt: options.prompt ?? 'consent',
  })

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
}

type LoadTokenOptions = Options & {
  code: string;
  clientSecret: string;
}

type LoadTokenResponse = {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
  scope: string;
  tokenType: string;
}
type LoadTokenRawResponse = {
  access_token: string;
  expires_in: number;
  refresh_token: string;
  scope: string;
  token_type: string;
}
export const loadToken = async (options: LoadTokenOptions): Promise<LoadTokenResponse> => {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: options.clientId,
      client_secret: options.clientSecret,
      redirect_uri: options.redirectTo,
      grant_type: 'authorization_code',
      code: options.code,
    }).toString(),
  })

  const data = (await response.json()) as LoadTokenRawResponse

  return {
    accessToken: data.access_token,
    expiresIn: data.expires_in,
    refreshToken: data.refresh_token,
    scope: data.scope,
    tokenType: data.token_type,
  }
}

type UserInfoRaw = {
  id: string;
  email: string;
  verified_email: boolean;
  name?: string;
  given_name?: string;
  family_name?: string;
  picture: string;
  hd?: string;
}

type UserInfo = {
  id: string;
  name: string;
  firstName: string;
  email: string;
  verifiedEmail: boolean;
  picture: string;
  domain?: string;
}

export const getUserInfo = async (token: string): Promise<UserInfo> => {
  const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
  const data = (await response.json()) as UserInfoRaw

  let name = data.name
  if (!name) {
    if (data.given_name && data.family_name) {
      name = `${data.given_name} ${data.family_name}`
    } else {
      name = data.email
    }
  }

  return {
    id: data.id,
    email: data.email,
    name,
    firstName: data.given_name ?? data.email,
    verifiedEmail: data.verified_email,
    picture: data.picture,
    domain: data.hd,
  }
}
