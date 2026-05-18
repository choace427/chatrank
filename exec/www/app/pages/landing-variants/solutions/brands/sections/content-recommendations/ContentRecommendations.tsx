
import { FeatureWithSmallDemo } from '~/components/feature-layout/FeatureWithSmallDemo'
import { FeatureItems } from '~/components/feature-layout/FeatureItems'
import { ProductImage } from '~/components/feature-layout/ProductImage'

export const ContentRecommendations = () => {
  return (
    <FeatureWithSmallDemo
      swap
      title="Smart Content Recommendations"
      description="Get AI-powered insights into what content performs best for your audience. Our advanced analysis helps you create more engaging content by learning from successful patterns and industry trends."
      color="gray"
      productFeatureBody={<ProductImage title="Content Recommendations" productImage="/img/screenshots/content-authoring.png" />}
      descriptionBody={
        <FeatureItems>
          <FeatureItems.Item title="Performance-Based Recommendations" description="Receive data-driven suggestions for content topics and formats based on what's working best in your industry and with your audience." />
          <FeatureItems.Item title="AI Source Analysis" description="Automatically categorize and analyze content sources to understand which AI models and prompts generate the most engaging content." />
          <FeatureItems.Item title="Premium Templates" description="Access a curated library of high-performing content templates optimized for different industries and content types." />
          <FeatureItems.Item title="Content Strategy Insights" description="Get actionable insights on content length, style, and structure that drive the best engagement and conversion rates." />
        </FeatureItems>
      }
      scrollId="feature-brand-content-recommendations"
    />
  )
}
