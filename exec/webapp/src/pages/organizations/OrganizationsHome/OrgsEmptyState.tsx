import { styled } from '@chatrank/styled'
import { Button, Heading, Card, Flex, Text, Input } from '@chatrank/ui-kit'
import { CubeDots, GridPlus } from 'iconoir-react'
import { useTrpc } from '~/infra/trpc'
import { useCallback, useState } from 'react'
import { useIsAdmin, useClientConfig } from '@/services/session/useSession'

const Container = styled.div('flex flex-col items-center justify-center h-screen max-w-2xl max-md:px-6 mx-auto')
const NewOrgButtonContainer = styled.div('mt-12 flex flex-col items-start gap-8 w-full')
const NewOrgButtonBar = styled.div('grid md:grid-cols-2 max-md:grid-cols-1 gap-2 w-full')

export const OrgsEmptyState = () => {
  const trpc = useTrpc()
  const isAdmin = useIsAdmin()
  const clientConfig = useClientConfig()
  const [isAgency, setIsAgency] = useState(false)
  const [organizationName, setOrganizationName] = useState('')
  const createOrgMutation = trpc.organizations.createOrganization.useMutation()
  const createBrandMutation = trpc.brands.createBrand.useMutation()

  const createOrg = useCallback(async () => {
    const org = await createOrgMutation.mutateAsync({ name: organizationName, isAgency })
    await fetch(`/api/auth/token/refresh`)
    if (isAgency) {
      window.location.href = `/a/${org.id}?showNewUserOnboarding=true`
    } else {
      const brand = await createBrandMutation.mutateAsync({ name: organizationName, organizationId: org.id })
      window.location.href = `/b/${brand.id}?showNewUserOnboarding=true`
    }
  }, [createOrgMutation, createBrandMutation, organizationName, isAgency])

  return (
    <Container>
      {isAdmin && (
        <div className='h-24' /> 
        // Placeholder to help balance out v-align
      )}
      <NewOrgButtonContainer>
        <Flex direction="vertical" gap="md" className="w-full">
          <Flex direction="vertical">
            <Heading size="lg">What should we call you?</Heading>
            <Text size="xs">Enter a name for your organization.</Text>
          </Flex>
          <Input
            placeholder="Enter your organization name"
            value={organizationName}
            className="w-full"
            onChange={(e) => setOrganizationName(e.target.value)}
          />
        </Flex>
        <Flex direction="vertical" gap="md" fillContainer>
          <Flex direction="vertical">
            <Heading size="lg">What type of organization are you?</Heading>
            <Text size="xs">Select the type of organization you are creating. If you are an agency looking to evaluate ChatRank, you can create a brand and add it to your agency later.</Text>
          </Flex>
          <NewOrgButtonBar>
            {[
              { name: 'I’m a Brand', isAgency: false, icon: CubeDots, description: 'Improve your brand or organization’s presence with ChatRank' },
              { name: 'I’m an Agency', isAgency: true, icon: GridPlus, description: 'Manage multiple client brands through ChatRank' },
            ].map((iter) => (
              <Card.Radio
                key={iter.name}
                padding="lg"
                checked={isAgency === iter.isAgency}
                onChange={async (e) => {
                  e.stopPropagation()
                  e.preventDefault()
                  if (e.target.checked) {
                    setIsAgency(iter.isAgency)
                  }
                }}
              >
                <Flex direction="horizontal" gap="lg">
                  <iter.icon className={styled.cx('size-8 shrink-0', (isAgency === iter.isAgency) ? 'text-orange-500' : '')} strokeWidth={1} />
                  <Flex direction="vertical">
                    <Heading
                      size="lg"
                      className={(isAgency === iter.isAgency) ? 'text-orange-500' : ''}
                    >
                      {iter.name}
                    </Heading>
                    <Text
                      size="xs"
                      className={(isAgency === iter.isAgency) ? 'text-orange-500' : ''}
                    >
                      {iter.description}
                    </Text>
                  </Flex>
                </Flex>
              </Card.Radio>
            ))}
          </NewOrgButtonBar>
        </Flex>
        <Flex direction="horizontal" gap="lg" className="justify-end" fillContainer>
          <Button
            variant="primary"
            size="lg"
            disabled={organizationName.length === 0}
            onClick={async () => {
              await createOrg()
            }}
          >
            {isAgency ? 'Create your Agency' : 'Create your Brand'}
            <Button.NavArrowRight />
          </Button>
        </Flex>
      </NewOrgButtonContainer>
      {isAdmin && (
        <div className="flex flex-row items-center justify-center mt-24">
          <Button.Link to={`${clientConfig.AdminUrl}/admin`} variant="tertiary" size="sm">
            Open Admin
            <Button.NavArrowRight hiddenUntilHover />
          </Button.Link>
        </div>
      )}
    </Container>
  )
}
