// sitemap: lastmod=2025-06-11T09:06:38+01:00 changefreq=monthly priority=1.0
import type { MetaFunction } from '@remix-run/cloudflare';
import { MainLanding } from '~/pages/landing-variants/main/MainLanding'
import { buildMeta } from '~/util/buildMeta';

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "ChatRank - Get leads from ChatGPT and Google Search AI Answers",
    ogTitle: "ChatRank | Get leads from ChatGPT and Google Search AI Answers",
    description: "Use ChatRank to get leads from ChatGPT and Google Search AI Answers. Chatrank's tools help companies from startups to large enterprises.",
    canonical: "https://chatrank.ai"
  });
};

export default function Index() {
  return (
    <MainLanding />
  );
}
