import z from 'zod'

const secretsSchemaKey = z.object({
  prod: z.string().optional(),
  dev: z.string(),
})

export const secretsSchema = z.object({
  OPENAI_API_KEY: secretsSchemaKey,
  FREE_TOOLS_OPENAI_API_KEY: secretsSchemaKey,
  GOOGLE_GEMINI_API_KEY: secretsSchemaKey,
  GOOGLE_OAUTH_CLIENT_SECRET: secretsSchemaKey,
  GOOGLE_OAUTH_CLIENT_ID: secretsSchemaKey,
  COOKIE_SIGNING_SECRET: secretsSchemaKey,
  PG_CONNECTION_STRING: secretsSchemaKey,
  PG_READ_CONNECTION_STRING: secretsSchemaKey,
  AGENT_OS_URL: secretsSchemaKey,
  SERPWOW_API_KEY: secretsSchemaKey,
  MOZ_API_KEY: secretsSchemaKey,
  TAVILY_API_KEY: secretsSchemaKey,
})

export type Schema = z.infer<typeof secretsSchema>

export type SecretsEnv = {
  [K in keyof Schema]: string
}

