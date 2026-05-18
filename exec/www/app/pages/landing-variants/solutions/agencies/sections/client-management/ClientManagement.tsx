
import { FeatureWithSmallDemo } from '~/components/feature-layout/FeatureWithSmallDemo'
import { FeatureItems } from '~/components/feature-layout/FeatureItems'
import { MockClientsAgencyList } from './MockClientsAgencyList'

export const ClientManagementFeature = () => {
  return (
    <FeatureWithSmallDemo
      title="Client Management"
      description="Manage multiple clients, all in one place. ChatRank is built for agencies - customizable reporting, billing, and access allow you to remain front and center in your client relationships."
      color="gray"
      productFeatureBody={<MockClientsAgencyList />}
      descriptionBody={
        <FeatureItems>
          <FeatureItems.Item title="Customizable Billing" description="Choose the billing method that works best for your agency. Allow customers to sign up directly and manage their accounts, or manage billing for multiple clients from one place." />
          <FeatureItems.Item title="Full Dashboard Access" description="See what your clients are seeing, and manage their accounts from one place." />
        </FeatureItems>
      }
      scrollId="feature-agency-client-management"
    />
  )
}
