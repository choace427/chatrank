import { Header } from '~/components/header/Header'
import { Footer } from '~/components/footer/Footer'
import { LogoBar } from '~/components/social-credit/logo-bar/LogoBar'
import { MainBody } from '~/components/layout/MainBody'
import { Divider } from '~/components/layout/Divider'
import { BrandsHero } from './sections/hero'
import { ContentRecommendations } from './sections/content-recommendations/ContentRecommendations'
import { UsageAnalytics } from './sections/usage-analytics/UsageAnalytics'
import { MonitoringFeature } from './sections/monitoring/Monitoring'
import { buildMeta } from '~/util/buildMeta'
import { MetaFunction } from '@remix-run/cloudflare'

export const meta: MetaFunction = (args) => {
  const title = 'ChatRank | Great for Brands'
  const ogTitle = 'ChatRank Great for Brands'
  return buildMeta({
    title,
    ogTitle,
    canonical: "https://chatrank.ai/solutions/brands",
    description: 'ChatRank is a powerful AI-powered SEO tool that helps brands improve their search visibility and ranking. Get insights into your brand’s performance with ChatGPT and Google Search AI Answers.',
  })
};

export const Brands = () => {
  return (
    <div>
      <Header />
      <BrandsHero />
      <LogoBar />
      <MainBody>
        <MonitoringFeature />
        <Divider />
        <ContentRecommendations />
        <Divider />
        <UsageAnalytics />
      </MainBody>
      <Footer showScheduler />
    </div>
  )
}