const connectSecret = `eXyupNnJ983iMyH8EhIlLFXUin3LhtEwK78UGnbWrodsxB`

export const makeAuthHeader = async () => {
  const ts = Date.now()

  const digest = await crypto.subtle.digest(
    { name: 'SHA-256' },
    new TextEncoder().encode(`${ts}:${connectSecret}`)
  )
  const hexString = [...new Uint8Array(digest)]
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
  return ({
    headers: {
      'Authorization': `AgentOS-Secret ${ts}:${hexString}`
    }
  })
}

type Result = { ok: true } | { ok: false, reason: string }
export const verifyAuthHeaderPayload = async (authHeaderPayload: string): Promise<Result> => {
  const [ts, hexString] = authHeaderPayload.split(':')
  if (!ts || !hexString) {
    return { ok: false, reason: 'Malformed auth header' }
  }
  const digest = await crypto.subtle.digest(
    { name: 'SHA-256' },
    new TextEncoder().encode(`${ts}:${connectSecret}`)
  )
  
  const hexString2 = [...new Uint8Array(digest)]
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
  if (hexString !== hexString2) {
    return { ok: false, reason: 'Invalid auth header' }
  }
  if (Date.now() - Number(ts) > 3000) {
    return { ok: false, reason: 'Auth header expired (only valid for 3s)' }
  }
  return { ok: true }
}

export const verifyAuthHeader = async (headers: Headers): Promise<Result> => {
  const authHeader = headers.get('Authorization')
  if (!authHeader) {
    return { ok: false, reason: 'Missing auth header' }
  }
  if (!authHeader.startsWith('AgentOS-Secret ')) {
    return { ok: false, reason: 'Invalid auth header' }
  }
  return await verifyAuthHeaderPayload(authHeader.split(' ')[1])
}

