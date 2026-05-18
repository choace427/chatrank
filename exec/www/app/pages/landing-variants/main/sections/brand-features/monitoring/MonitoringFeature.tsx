
import { JumboFeatureLayoutWithTestimonial } from '~/components/feature-layout/JumboFeatureLayoutWithTestimonial'
import { ProductImage } from '~/components/feature-layout/ProductImage'
import { TrendChart } from './TrendChart'

const showTrend = false

export const MonitoringFeature = () => {
  return (
    <JumboFeatureLayoutWithTestimonial
      title="Monitoring to Keep on Top of Your Brand"
      description="Clear and actionable tracking of your brand's vibility and ranking across models and topics."
      discoverTag="Learn more about monitoring"
      productFeatureBody={showTrend ? <TrendChart /> : <ProductImage title="Monitoring" productImage="/img/screenshots/app-landing-page-rivian.png" />}
      scrollId="feature-tracking"
      learnMoreLink="/solutions/brands#feature-brand-monitoring"
      testimonial={{
        splashImage: '/img/customer-testimonials/tip-top-k9.webp',
        quote: "We’ve been using ChatRank for 34 days, and following their plan, we’ve actually grown over 30% in search visibility",
        author: "Ryan Wimpey",
        authorTitle: "Founder, Tip Top K9",
        company: "Tip Top K9",
        action: {
          kind: 'video',
          src: 'https://player.vimeo.com/video/1089445559?h=06cca706e9&amp;badge=0&amp;autopause=0&autoplay=1&amp;player_id=0&amp;app_id=58479',
          label: 'Learn more about monitoring'
        }
      }}
    />
  )
}
