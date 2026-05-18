import { Favicon, Card, Flex, Heading, Button, Text } from "@chatrank/ui-kit"
import { useMemo } from "react"
import { filterNonNull } from "@chatrank/util"
import { Suitcase } from 'iconoir-react'
import { BillingStatus } from "~/components/entities/BillingStatus"

import { useTrpc } from "~/infra/trpc"

type Props = {
  client: {
    id: string
    name: string
    plan: string | null | undefined
    isPlanPaymentActive: boolean
  }
}
export const ClientCard = ({ client }: Props) => {
  const trpc = useTrpc()
  const { data: brands } = trpc.brands.loadOrganizationBrands.useQuery({ organizationId: client.id })

  const facepileItems = useMemo(() => {
    return filterNonNull(brands ?? []).map((brand) => ({ domain: brand.domain ?? '', alt: brand.name })).slice(0, 3)
  }, [brands])
  
  return (
    <Card padding="lg">
      <Flex gap="lg">
        <Favicon.FacePile size="xl" items={facepileItems} errorIcon={<Suitcase />} />
        <Flex direction="vertical" grow gap="sm">
          <Heading level={3}>{client.name}</Heading>
          <Flex gap="sm">
            <Text size="xs" className="text-gray-600">Plan: {client.plan ?? 'None'}</Text>
            <BillingStatus size="sm" isPlanPaymentActive={client.isPlanPaymentActive} />
          </Flex>
        </Flex>
        <div>
          <Button.Link to={`./${client.id}`} variant="secondary" size="sm">
            View
            <Button.NavArrowRight />
          </Button.Link>
        </div>
      </Flex>
    </Card>
  )
}
    