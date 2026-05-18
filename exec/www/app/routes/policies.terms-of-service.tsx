// sitemap: lastmod=2025-06-12T09:07:08+01:00 changefreq=monthly priority=0.2
import type { MetaFunction } from '@remix-run/cloudflare'
import TermsOfServicePage from '~/pages/policies/tos/TermsOfService'
import { buildMeta } from '~/util/buildMeta'

export const meta: MetaFunction = () => {
  return buildMeta({
    title: 'Terms of Service | ChatRank',
    description: 'ChatRank Terms of Service',
    canonical: 'https://chatrank.ai/policies/terms-of-service'
  })
}

export default function PrivacyTermsOfService() {
  return <TermsOfServicePage />
}