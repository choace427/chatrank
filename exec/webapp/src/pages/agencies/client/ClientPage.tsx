import { styled } from '@chatrank/styled'
import { Tabs, Heading, Button, Text, Animation } from "@chatrank/ui-kit"
import { useTrpc } from "~/infra/trpc"
import { useClientOrganizationId } from "~/services/session/useSession"
import { InfoCircle, Group, CreditCard, MultiplePages, Globe } from 'iconoir-react'
import { BasicInfo } from "./components/BasicInfo"
import { BillingSection } from "./components/BillingSection"
import { UsersSection } from "./components/UsersSection"
import { ReportsSection } from "./components/ReportsSection"
import { BrandsSection } from "./components/BrandsSection"
import { BillingStatus } from "~/components/entities/BillingStatus"
import { useFlagEnabled } from "~/util/useFlagEnabled"

const LoadingContainer = styled.div('w-full h-full flex items-center justify-center')

export const ClientPage = () => {
  const trpc = useTrpc()
  const clientOrganizationId = useClientOrganizationId()
  const { data: client, refetch: refetchClient } = trpc.organizations.loadClientOrganization.useQuery({ clientOrganizationId })
  const isReportsEnabled = useFlagEnabled('agencyReports')

  if (!client) {
    return (
      <LoadingContainer>
        <Animation.Loader playing className="size-24" />
      </LoadingContainer>
    )
  }

  return (
    <div className="space-y-6">
      <Button.Link to=".." inline variant="tertiary" frameLeft>
        <Button.NavArrowLeft />
        Clients
      </Button.Link>
      <Heading.Bar align="top">
        <Heading.TitleSection>
          <Heading level={2}>{client.name}</Heading>
          <Text size="xs" className="text-gray-600">Client ID: {clientOrganizationId}</Text>
          <Text size="xs" className="text-gray-600">Plan: {client.plan}</Text>
          <Text size="xs" className="text-gray-600">Billing Status: <BillingStatus size="xs" isPlanPaymentActive={client.isPlanPaymentActive} /></Text>
          <Text size="xs" className="text-gray-600">Owners: {client.owners?.length ? client.owners?.join(', ') : 'None'}</Text>
          <Text size="xs" className="text-gray-600">Created: {client.created ? new Date(client.created).toLocaleDateString() : ''}</Text>
        </Heading.TitleSection>
      </Heading.Bar>

      <Tabs
        tabs={[
          {
            key: 'brands',
            icon: Globe,
            label: 'Brands',
            content: <BrandsSection />
          },
          {
            key: 'info',
            icon: InfoCircle,
            label: 'Basic Information',
            content: <BasicInfo onClientUpdate={refetchClient} />
          },
          {
            key: 'users',
            icon: Group,
            label: 'Users',
            content: <UsersSection />
          },
          {
            key: 'billing',
            icon: CreditCard,
            label: 'Billing',
            content: <BillingSection />
          },
          ...(isReportsEnabled ? [
            {
              key: 'reports',
              icon: MultiplePages,
              label: 'Reports',
              content: <ReportsSection />
            }
          ] : []),
        ]}
      />
    </div>
  )
}
