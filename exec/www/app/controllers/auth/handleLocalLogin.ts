import { AppLoadContext, redirect } from "@remix-run/cloudflare";
import { getEnv } from '@chatrank/api'
import { redirectUrlFromRequestUrl } from './redirectUrlFromRequestUrl'
import { loadServerContext } from '@chatrank/api'
import { createSessionHeadersForUser } from './createSessionHeadersForUser'

export const handleLocalLogin = async (
  strategy: string | undefined,
  request: Request,
  context: AppLoadContext
) => {
  const env = getEnv(context)
  const requestUrl = new URL(request.url)
  const isLocalUrl = (requestUrl.host === 'localhost:5550' || requestUrl.host === 'localhost:5560')
  // VERY IMPORTANT TO NOT REMOVE THIS SAFEGUARD
  // ONLY AVAILABLE ON LOCAL DEV
  if (strategy !== 'local' || env.tier !== 'development' || !isLocalUrl) {
    console.log('strategy', strategy)
    console.log('env.tier', env.tier)
    console.log('isLocalUrl', isLocalUrl)
    console.log('requestUrl.host', requestUrl.host)
    throw new Error(`Unknown strategy: ${strategy}`)
  }
  // get form values
  const formData = await request.formData()

  const search = new URLSearchParams(new URL(request.url).search);
  const email = search.get('email') || formData.get('email')?.toString()

  if (!email) {
    throw new Error('Email is required')
  }
  // get state
  const returnUrl = search.get('returnUrl') || formData.get('returnUrl')?.toString()
  let refererDomain = search.get('domain') || formData.get('domain')?.toString()

  
  let tokenRedirectTo = redirectUrlFromRequestUrl(request.url)
  if (refererDomain?.startsWith('http://localhost:5560')) {
    tokenRedirectTo = redirectUrlFromRequestUrl(request.url.replace('5550', '5560'))
  }

  const userInfo = {
    email,
    name: email,
    picture: '',
  }
  
  // Create or get user
  const ctx = await loadServerContext(context, request)
  let user = await ctx.services.db.users.getByEmail(userInfo.email)
  if (!user) {
    // Create user with organization
    user = await ctx.services.db.users.create({
      email: userInfo.email,
      name: userInfo.name,
      avatarUrl: userInfo.picture,
      memberships: [],
    })
  }

  if (!user) {
    throw new Error('User not found')
  }

  const isNewUser = !user.memberships || user.memberships.length === 0

  let redirectTo: string = '/'
  if (user.email.endsWith('@chatrank.ai')) {
    refererDomain = 'http://localhost:5550'
    redirectTo = '/admin'
  }
  
  const hostname = new URL(refererDomain || 'http://localhost:5560').hostname
  const redirectHost = hostname.includes('localhost') ? '' : `https://app.${hostname}`
  let redirectPath = returnUrl ?? redirectTo
  if (!redirectPath.startsWith('/')) {
    redirectPath = `/${redirectPath}`
  }

  console.log('redirecting to', `${redirectHost}${redirectPath}`)

  if (isNewUser) {
    redirectPath = `/orgs?isNewUser=true`
  }

  return redirect(`${redirectHost}${redirectPath}`, {
    headers: await createSessionHeadersForUser(context, request, { userId: user.id }),
  });
}
