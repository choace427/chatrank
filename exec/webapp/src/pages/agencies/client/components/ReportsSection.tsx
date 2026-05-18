import { Card, Flex, Heading } from '@chatrank/ui-kit'
import { useTrpc } from '~/infra/trpc'
import { useClientOrganizationId } from '~/services/session/useSession'

export const ReportsSection = () => {
  const trpc = useTrpc()
  const organizationId = useClientOrganizationId()
  const { data: brands } = trpc.brands.loadOrganizationBrands.useQuery({ organizationId })

  return (
    <Card padding="lg">
      <Heading.Bar>
        <Heading.TitleSection>
          <Heading level={3}>Reports</Heading>
        </Heading.TitleSection>
      </Heading.Bar>
      <Flex direction="vertical" gap="md">
        <div className="font-medium">Active Brands</div>
        {brands?.map(brand => (
          <Flex key={brand.id} gap="md" className="items-center">
            <div>{brand.name}</div>
            <div className="text-gray-600">{brand.domain}</div>
          </Flex>
        ))}
        {!brands?.length && (
          <p className="text-gray-600">No brands configured yet</p>
        )}
      </Flex>
    </Card>
  )
}
