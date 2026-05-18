import type { AppLoadContext } from "@remix-run/cloudflare";

export type Env = {
  tier: "development" | "production";
  secrets: {
    OpenAIKey: string;
    GeminiApiKey: string;
    GoogleOauthClientSecret: string;
    GoogleOauthClientId: string;
    CookieSigningSecret: string;
    PostgresConnectionString: string;
    PostgresReadConnectionString: string;
    TavilyApiKey: string;
    StripeApiKey: string;
    StripeWebhookSecret: string;
  };
  dependencies: {
    workersCache: KVNamespace;
  };
  config: {
    AppUrl: string;
    WWWUrl: string;
    AgentOsUrl: string;
    ChatRankCompanyBrandId: string;
    ScraperUserAgent: string;
  };
};

const envFromContext = (context: AppLoadContext) => {
  const cf = context.cloudflare as unknown as { env: Record<string, unknown> };
  return cf.env;
};

export const getEnv = (context: AppLoadContext): Env => {
  const env = envFromContext(context);
  const tier =
    env.WRANGLER_ENV === "development" ? "development" : "production";
  console.log("env::", env);
  return {
    tier,
    secrets: {
      OpenAIKey: env.OPENAI_API_KEY as string,
      GeminiApiKey: env.GOOGLE_GEMINI_API_KEY as string,
      GoogleOauthClientSecret: env.GOOGLE_OAUTH_CLIENT_SECRET as string,
      GoogleOauthClientId: env.GOOGLE_OAUTH_CLIENT_ID as string,
      CookieSigningSecret: env.COOKIE_SIGNING_SECRET as string,
      PostgresConnectionString: env.PG_CONNECTION_STRING as string,
      PostgresReadConnectionString: env.PG_READ_CONNECTION_STRING as string,
      TavilyApiKey: env.TAVILY_API_KEY as string,
      StripeApiKey: env.STRIPE_API_KEY as string,
      StripeWebhookSecret: env.STRIPE_WEBHOOK_SECRET as string,
    },
    dependencies: {
      workersCache: env.chatrankworkercache as KVNamespace,
    },
    config: {
      AppUrl:
        tier === "development"
          ? "http://localhost:5560"
          : "https://app.chatrank.ai",
      WWWUrl:
        tier === "development"
          ? "http://localhost:5550"
          : "https://chatrank.ai",
      AgentOsUrl: env.AGENT_OS_URL as string,
      ChatRankCompanyBrandId:
        tier === "development"
          ? "brnd_m6tt4b5lpg0a9pa2"
          : "brnd_m9a5ysb5hqyhy2vw",
      ScraperUserAgent: "ChatRankBot",
    },
  };
};
