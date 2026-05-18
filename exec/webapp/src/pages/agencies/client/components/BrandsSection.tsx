import { Button, Flex, Card, Text } from '@chatrank/ui-kit'
import { Plus, Globe } from 'iconoir-react'
import { useTrpc } from '~/infra/trpc'
import { capabilities, toPlan } from '@chatrank/pricing'
import { useClientOrganizationId, useAgencyOrganization } from '~/services/session/useSession'
import { useClientConfig } from '~/services/session/useSession'

export const BrandsSection = () => {
  const trpc = useTrpc()
  const clientOrganizationId = useClientOrganizationId()
  const agencyOrganization = useAgencyOrganization()
  const { data: client } = trpc.organizations.loadClientOrganization.useQuery({ clientOrganizationId })
  const { data: brands } = trpc.brands.loadOrganizationBrands.useQuery({ organizationId: clientOrganizationId })
  const config = useClientConfig()

  const canAddMore = capabilities.getBrandLimit(toPlan(client?.plan)) > (brands?.length ?? 0)

  return (
    <Card padding="lg">
      <Flex direction="vertical" gap="lg">
        <Flex gap="sm" direction="vertical" className="items-start justify-between">
          <Button
            size="xs"
            variant="secondary"
            disabled={!canAddMore}
          >
            Add Brand
            <Plus />
          </Button>
          {!canAddMore && (
            <Text size="xs" className="text-gray-600">
              You have reached the maximum number of brands for your client’s plan
            </Text>
          )}
        </Flex>

        <div className="grid grid-cols-2 gap-4">
          {brands?.map(brand => (
            <div key={brand.id} className="border rounded-lg p-4">
              <Flex gap="md" className="items-start">
                <div className="p-2 bg-gray-50 rounded-lg">
                  <Globe className="w-5 h-5 text-gray-600" />
                </div>
                <Flex direction="vertical" gap="xs" grow>
                  <div className="font-medium">{brand.name}</div>
                  <div className="text-sm text-gray-600">{brand.domain ? brand.domain : 'No domain configured'}</div>
                </Flex>
                <Button.Anchor
                  size="xs"
                  variant="tertiary"
                  href={`${config.APIUrl}/api/agencies/${agencyOrganization.id}/impersonate/${clientOrganizationId}?brandId=${brand.id}`}
                >
                  View Brand Dashboard
                  <Button.NavArrowRight />
                </Button.Anchor>
              </Flex>
            </div>
          ))}
        </div>

        {!brands?.length && (
          <div className="text-center py-12 text-gray-600">
            <p>No brands configured yet</p>
            <p className="text-sm">Add your first brand to start tracking</p>
          </div>
        )}
      </Flex>
    </Card>
  )
}
