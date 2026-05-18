
import { FeatureWithSmallDemo } from '~/components/feature-layout/FeatureWithSmallDemo'
import { FeatureItems } from '~/components/feature-layout/FeatureItems'
import { ProductImage } from '~/components/feature-layout/ProductImage'

export const MonitoringFeature = () => {
  return (
    <FeatureWithSmallDemo
      title="AI Monitoring"
      description="Track and analyze AI-powered SEO performance across multiple prompts and leading language models. Get real-time insights into your competitors' strategies and optimize your content accordingly."
      color="blue"
      productFeatureBody={<ProductImage title="AI Monitoring" productImage="/img/screenshots/app-landing-page-rivian.png" />}
      descriptionBody={
        <FeatureItems>
          <FeatureItems.Item title="Multi-Prompt Tracking" description="Monitor multiple AI prompts simultaneously to optimize your SEO content generation and track performance across different approaches." />
          <FeatureItems.Item title="Cross-Model Analytics" description="Compare results across leading AI models including GPT-4, and Google AI Overviews to identify the most effective content generation strategies." />
          <FeatureItems.Item title="Competitive Intelligence" description="Gain insights into competitor AI-driven SEO strategies and benchmark your performance against industry leaders." />
          <FeatureItems.Item title="Real-time Monitoring" description="Get instant updates on your AI-generated content performance and make data-driven optimizations to improve SEO rankings." />
        </FeatureItems>
      }
      scrollId="feature-brand-monitoring"
    />
  )
}
