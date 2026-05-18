// sitemap: ignore
import type { LoaderFunctionArgs, MetaFunction } from '@remix-run/cloudflare';
import { useLoaderData } from '@remix-run/react';
import { LoginPage } from '~/pages/login/Login'
import { buildMeta } from '~/util/buildMeta';

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "ChatRank Login - Get leads from ChatGPT and Google Search AI Answers",
    ogTitle: "ChatRank Login | Get leads from ChatGPT and Google Search AI Answers",
    description: "Login to your ChatRank account",
    canonical: "https://chatrank.ai/login"
  });
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  return {
    isLocal: request.url.startsWith('http://localhost') || request.url.startsWith('http://127.0.0.1')
  }
}

export default function Index() {
  const { isLocal } = useLoaderData<typeof loader>()
  return (
    <LoginPage isLocal={isLocal} />
  );
}
