import { Header } from '~/components/header/Header'
import { Footer } from '~/components/footer/Footer'
import { LogoBar } from '~/components/social-credit/logo-bar/LogoBar'
import { MainBody } from '~/components/layout/MainBody'
import { Divider } from '~/components/layout/Divider'
import { AgenciesHero } from './sections/hero'
import { ClientManagementFeature } from './sections/client-management/ClientManagement'
import { SalesEnablement } from './sections/sales-enablement/SalesEnablement'
import { FairPricingFeature } from './sections/fair-pricing/FairPricing'
import { buildMeta } from '~/util/buildMeta'
import { MetaFunction } from '@remix-run/cloudflare'

export const meta: MetaFunction = (args) => {
  const title = 'ChatRank | Great for Agencies'
  const ogTitle = 'ChatRank Great for Agencies'
  return buildMeta({
    title,
    ogTitle,
    canonical: "https://chatrank.ai/solutions/agencies",
    description: 'ChatRank enabled agencies to build their AI-powered SEO services. Get insights into your clients’ brand performance with ChatGPT and Google Search AI Answers.',
  })
};

export const Agencies = () => {
  return (
    <div>
      <Header />
      <AgenciesHero />
      <LogoBar />
      <MainBody>
        <ClientManagementFeature />
        <Divider />
        <SalesEnablement />
        <Divider />
        <FairPricingFeature />
      </MainBody>
      <Footer showScheduler />
    </div>
  )
}