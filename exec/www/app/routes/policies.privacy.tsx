// sitemap: lastmod=2025-06-14T09:07:08+01:00 changefreq=monthly priority=0.2
import type { MetaFunction } from '@remix-run/cloudflare'
import { PrivacyPolicyPage } from '~/pages/policies/privacy/PrivacyPolicy'
import { buildMeta } from '~/util/buildMeta'

export const meta: MetaFunction = () => {
  return buildMeta({
    title: 'Privacy Policy | ChatRank',
    description: 'ChatRank Privacy Policy - Learn how we protect your data and privacy.',
    canonical: 'https://chatrank.ai/policies/privacy'
  })
}

export default function PrivacyPolicy() {
  return <PrivacyPolicyPage />
}
