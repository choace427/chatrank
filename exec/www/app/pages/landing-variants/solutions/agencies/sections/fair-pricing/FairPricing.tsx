
import { FeatureWithSmallDemo } from '~/components/feature-layout/FeatureWithSmallDemo'
import { FeatureItems } from '~/components/feature-layout/FeatureItems'
import { MockRevShare } from './MockRevShare'

export const FairPricingFeature = () => {
  return (
    <FeatureWithSmallDemo
      title="Fair & Flexible Pricing"
      description="We’ll work with you to determine the right pricing for your agency. Whether you want to entirely own the client relationship or let us handle it, we’ve got you covered."
      color="blue"
      productFeatureBody={<MockRevShare />}
      descriptionBody={
        <FeatureItems>
          <FeatureItems.Item title="White Label" description="Choose the billing method that works best for your agency. Allow customers to sign up directly and manage their accounts, or manage billing for multiple clients from one place." />
          <FeatureItems.Item title="Direct Billing" description="See what your clients are seeing, and manage their accounts from one place." />
          <FeatureItems.Item title="Centralized Billing" description="See what your clients are seeing, and manage their accounts from one place." />
          <FeatureItems.Item title="Shared Credits" description="See what your clients are seeing, and manage their accounts from one place." />
        </FeatureItems>
      }
      scrollId="feature-agency-fair-pricing"
    />
  )
}
