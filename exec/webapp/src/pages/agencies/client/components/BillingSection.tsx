import { Card, Flex, Heading, Animation } from '@chatrank/ui-kit'
import { useTrpc } from '~/infra/trpc'
import { useClientOrganizationId } from '~/services/session/useSession'
import { BillingStatus } from '~/components/entities/BillingStatus'

export const BillingSection = () => {
  const trpc = useTrpc()
  const organizationId = useClientOrganizationId()
  const { data: client } = trpc.organizations.loadClientOrganization.useQuery({ clientOrganizationId: organizationId })


  if (!client) {
    return (
      <Card padding="lg">
        <Animation.Loader />
      </Card>
    )
  }

  return (
    <Card padding="lg">
      <Heading.Bar>
        <Heading.TitleSection>
          <Heading level={3}>Billing</Heading>
        </Heading.TitleSection>
      </Heading.Bar>
      <Flex direction="vertical" gap="lg">
        <Flex gap="md" className="items-center">
          <div className="font-medium">Plan:</div>
          <div>{client?.plan}</div>
        </Flex>
        <Flex gap="md" className="items-center">
          <div className="font-medium">Status:</div>
          <BillingStatus size="sm" isPlanPaymentActive={client?.isPlanPaymentActive ?? false} />
        </Flex>
      </Flex>
    </Card>
  )
}
