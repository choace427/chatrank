
import { FeatureWithSmallDemo } from '~/components/feature-layout/FeatureWithSmallDemo'
import { FeatureItems } from '~/components/feature-layout/FeatureItems'
import { TrendChart } from './TrendChart'

export const SalesEnablement = () => {
  return (
    <FeatureWithSmallDemo
      swap
      title="Built-in Sales Enablement"
      description="Built in reporting to help you close more deals. We work with agencies to provide the best tools for your sales and growth teams."
      color="light-orange"
      productFeatureBody={<TrendChart />}
      descriptionBody={
        <FeatureItems>
          <FeatureItems.Item title="Prospect Reports" description="Generate engaging reports for your prospect customers to help them understand the value of your offering." />
        </FeatureItems>
      }
      scrollId="feature-agency-sales-enablement"
    />
  )
}
