import { styled } from '@chatrank/styled'
import { Card, Button, Heading, Flex, Favicon, Pill, Text } from '@chatrank/ui-kit'
import { NavArrowRight, Plus } from 'iconoir-react'
import { useTrpc } from '~/infra/trpc'
import { filterNonNull } from '@chatrank/util'
import { GlobalLoading } from '~/pages/common/GlobalLoading'
import { useIsAdmin, useClientConfig, useMe } from '@/services/session/useSession'
import { toSelectablePlan } from '@chatrank/pricing'
import { OrgsEmptyState } from './OrgsEmptyState'
import { useCallback, useMemo } from 'react'
import { PlanHoverCard } from '~/pages/onboarding/pages/plans/PlansMini'

const Container = styled.div('max-w-4xl mx-auto py-12 px-6')
const Header = styled.div('flex justify-between items-center mb-8')
const Title = styled.h1('text-3xl font-bold')
const NewOrgButtonContainer = styled.div('mt-12 flex flex-col items-center gap-2')
const NewOrgButtonBar = styled.div('flex justify-center gap-2')

const OrgName = styled(Heading, { size: 'sm', level: 3 })('opacity-80 flex items-center gap-2')
const AgencyName = styled(Heading, { size: 'lg', level: 3 })('')
const BrandName = styled(Heading, { size: 'lg', level: 4 })('')
const CardBody = styled.div('space-y-2')
const AddBrandBar = styled(Flex, { direction: 'horizontal' })('justify-center gap-2 mt-2')

export const OrganizationsHome = () => {
  const trpc = useTrpc()
  const isAdmin = useIsAdmin()
  const me = useMe()
  const clientConfig = useClientConfig()
  const { data: organizations } = trpc.organizations.loadAllUserOrganizations.useQuery()
  const { data: brandsRaw } = trpc.brands.loadAllUserBrands.useQuery()
  const createOrgMutation = trpc.organizations.createOrganization.useMutation()
  const createBrandMutation = trpc.brands.createBrand.useMutation()
  const canCreateOrgs = useMemo(() => {
    if (!organizations || !me) return false
    if (isAdmin) return true
    return organizations.filter(org => !org.owners.includes(me.id)).length < 5
  }, [organizations, me, isAdmin])

  const addOrgBrand = useCallback(async (orgId: string) => {
    const brand = await createBrandMutation.mutateAsync({ organizationId: orgId, name: 'My Brand' })
    await fetch(`/api/auth/token/refresh`)
    window.location.href = `/b/${brand.id}?showNewUserOnboarding=true`
  }, [createBrandMutation])

  const createOrg = useCallback(async (kind: 'agency' | 'brand') => {
    const isAgency = kind === 'agency'
    const name = isAgency ? 'New Agency' : 'New Brand'
    const org = await createOrgMutation.mutateAsync({ name, isAgency })
    console.log(`Created org ${org.id}`)
    await fetch(`/api/auth/token/refresh`)
    if (isAgency) {
      console.log(`Redirecting to /a/${org.id}`)
      window.location.href = `/a/${org.id}`
    } else {
      const brand = await createBrandMutation.mutateAsync({ organizationId: org.id, name: 'My Brand' })
      console.log(`Created brand ${brand.id}`)
      window.location.href = `/b/${brand.id}?showNewUserOnboarding=true`
    }
  }, [createOrgMutation, createBrandMutation])

  if (!organizations || !brandsRaw) {
    return <GlobalLoading />
  }

  const brands = filterNonNull(brandsRaw)

  const isEmpty = organizations.length === 0 && brands.length === 0

  if (isEmpty) {
    return <OrgsEmptyState />
  }

  return (
    <Container>
      <Header>
        <Title className="text-center w-full">Your Organizations</Title>
      </Header>

      <Card padding="xl" className='space-y-8 max-w-[30rem] mx-auto'>
        {filterNonNull(organizations).map(org => {
          const orgBrands = brands.filter(b => b.organizationId === org.id)
          if (org.isAgency) {
            return (
              <Flex direction="horizontal" key={org.id} className='items-center justify-between'>
                <AgencyName>{org.name}</AgencyName>
                <Button.Anchor
                  icon={<NavArrowRight className="w-4 h-4" />}
                  href={`/a/${org.id}`}
                  variant="secondary"
                  size="sm"
                >
                  Open
                </Button.Anchor>
              </Flex>
            )
          }

          const selectablePlan = toSelectablePlan(org.plan)

          return (
            <CardBody key={org.id}>
              <OrgName>
                {org.name}
                {!selectablePlan && (
                  <Pill color={org.isPlanPaymentActive ? 'blue' : 'gray'} size="xs">Inactive</Pill>
                )}
                {selectablePlan && (
                  <PlanHoverCard plan={selectablePlan}>
                    <Pill color={org.isPlanPaymentActive ? 'blue' : 'gray'} size="xs">{selectablePlan}</Pill>
                  </PlanHoverCard>
                )}
              </OrgName>
              {orgBrands.map((brand) => (
                <Flex direction="horizontal" gap="none" className='items-center justify-between' key={brand.id}>
                  <Flex direction="horizontal" gap="md" className='items-center'>
                    <Favicon
                      size="sm"
                      domain={brand.domain}
                      alt={brand.name}
                      className="shrink-0"
                    />
                    <BrandName>{brand.name}</BrandName>
                  </Flex>
                  <Button.Anchor
                    icon={<NavArrowRight className="w-4 h-4" />}
                    href={org.isPlanPaymentActive ? `/b/${brand.id}` : `/b/${brand.id}?showNewUserOnboarding=true`}
                    variant="secondary"
                    size="sm"
                  >
                    {org.isPlanPaymentActive ? 'Open' : 'Setup'}
                  </Button.Anchor>
                </Flex>
              ))}
              {!org.isAgency && (
                <AddBrandBar>
                  <Button
                    disabled={!org.isPlanPaymentActive}
                    icon={<Plus className="w-4 h-4" />}
                    onClick={() => addOrgBrand(org.id)}
                    variant="tertiary"
                    size={orgBrands.length === 0 ? "sm" : "xs"}
                  >
                    Add Brand
                  </Button>
                </AddBrandBar>
              )}
            </CardBody>
          )
        })}
      </Card>
      <NewOrgButtonContainer>
        <Heading size="xs">Create a new Organization</Heading>
        {!canCreateOrgs && (
          <Text size="xs" className='text-gray-500'>
            You have reached the maximum number of organizations you can create.
          </Text>
        )}
        <NewOrgButtonBar>
          <Button
            icon={<Plus className="w-4 h-4" />}
            variant="secondary"
            disabled={!canCreateOrgs}
            size="sm"
            onClick={async () => createOrg('brand')}
          >
            For Brands
          </Button>
          <Button
            icon={<Plus className="w-4 h-4" />}
            variant="secondary"
            disabled={!canCreateOrgs}
            size="sm"
            onClick={async () => createOrg('agency')}
          >
            For Agencies
          </Button>
        </NewOrgButtonBar>
      </NewOrgButtonContainer>
      {isAdmin && (
        <div className="flex flex-row items-center justify-center mt-12">
          <Button.Link to={`${clientConfig.AdminUrl}/admin`} variant="secondary" size="sm">
            Open Admin
          </Button.Link>
        </div>
      )}
    </Container>
  )
}
