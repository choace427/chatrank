import { z } from 'zod'

const AuthStateSchema = z.object({
	returnUrl: z.string().optional().nullable(),
  domain: z.string(),
	integration: z.enum(['GoogleTracking']).optional().nullable(),
  brandId: z.string().optional().nullable(),
  referral: z.string().optional().nullable(),
  propertyId: z.string().optional().nullable(),
})

type AuthState = z.infer<typeof AuthStateSchema>

export const encodeAuthState = (state: AuthState) => {
  return btoa(JSON.stringify(state))
}

export const decodeAuthState = (state: string) => {
  return AuthStateSchema.parse(JSON.parse(atob(state)))
}
