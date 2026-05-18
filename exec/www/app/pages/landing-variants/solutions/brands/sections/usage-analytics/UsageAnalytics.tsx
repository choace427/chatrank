
import { FeatureWithSmallDemo } from '~/components/feature-layout/FeatureWithSmallDemo'
import { FeatureItems } from '~/components/feature-layout/FeatureItems'
import { TrendChart } from './TrendChart'

export const UsageAnalytics = () => {
  return (
    <FeatureWithSmallDemo
      title="ChatGPT Usage Analytics"
      description="Track and analyze all traffic from ChatGPT to your website with our seamless Google Analytics integration. Understand how AI drives your traffic and optimize your content strategy."
      color="light-orange"
      productFeatureBody={<TrendChart />}
      descriptionBody={
        <FeatureItems>
          <FeatureItems.Item title="Page-Level Tracking" description="Monitor ChatGPT-driven traffic to specific pages and understand which content performs best in AI conversations." />
          <FeatureItems.Item title="Google Analytics Integration" description="Seamlessly integrate with GA4 to track AI-driven visits, conversions, and user behavior alongside your traditional traffic." />
          <FeatureItems.Item title="Conversation Attribution" description="Track which ChatGPT conversations and prompts are driving the most valuable traffic to your website." />
          <FeatureItems.Item title="Performance Dashboard" description="View comprehensive analytics about your AI-driven traffic, including engagement metrics, conversion rates, and user journey analysis." />
        </FeatureItems>
      }
      scrollId="feature-brands-usage-analytics"
    />
  )
}
