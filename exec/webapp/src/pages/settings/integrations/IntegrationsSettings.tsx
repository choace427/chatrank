import { styled } from '@chatrank/styled'
import { useBrandAndOrganization } from '@/services/session/useSession'
import { Card, Button, Text, Heading, Flex, Input } from '@chatrank/ui-kit'
import { SiGoogleanalytics, SiGooglesearchconsole } from '@icons-pack/react-simple-icons'
import { useMemo, useState } from 'react'
import { useTrpc } from '~/infra/trpc'

const Layout = styled.div('w-full h-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4')
const LoginForm = styled.form('')
const SmallGapSection = styled.div('space-y-1')
const IntegrationJumbo = styled.div('w-full px-5 py-6 bg-red-500')
const IntegrationBody = styled.div('p-5 space-y-5')
const IntegrationCard = styled(Card)('flex flex-col gap-4 overflow-hidden')
const LogoContainer = styled.div('flex items-center gap-4 text-white')
const IconContainer = styled.div('p-3 bg-white rounded-lg')
const FeatureList = styled.ul('list-disc pl-4 text-sm text-gray-600 mt-2')

export const IntegrationsSettings = () => {
  const trpc = useTrpc()
  const { brand, brandId } = useBrandAndOrganization()
  const [manuallySetPropertyId, setPropertyId] = useState('')
  const { data: googleIntegrationData, isLoading } = trpc.integrations.loadIntegrations.useQuery({ brandId, integrationKey: 'GoogleTracking' })

  const googleData = useMemo(() => {
    const g = googleIntegrationData?.data
    if (g?.kind === 'GoogleTracking') {
      return g
    }
    return null
  }, [googleIntegrationData])

  const propertyId = manuallySetPropertyId || googleData?.data?.propertyId || ''

  return (
    <Layout>
      <IntegrationCard>
        <LoginForm
          action={`/api/auth/google?brandId=${brandId}&integration=GoogleTracking&scopes=${encodeURIComponent(['analytics', 'searchConsole'].join(','))}&returnUrl=${encodeURIComponent(`/b/${brand.id}/settings/integrations`)}&propertyId=${encodeURIComponent(propertyId)}`}
          method="post"
        >
          <IntegrationJumbo>
            <LogoContainer>
              <IconContainer>
                <img className="size-6" src="/logos/google.svg" />
              </IconContainer>
              <Heading level={3} className="text-xl">Google Tracking</Heading>
            </LogoContainer>
          </IntegrationJumbo>
          <IntegrationBody>
            <SmallGapSection>
              <Text className="text-sm text-gray-600">
                Connect with Google Analytics and Search Console to track website performance and bot traffic.
              </Text>
              <FeatureList>
                <li>Track bot and direct user traffic</li>
                <li>Parse and monitor sitemaps</li>
                <li>Analyze search performance</li>
              </FeatureList>
            </SmallGapSection>
            <SmallGapSection>
              <Heading level={4} className="text-xs">Required Permissions:</Heading>
              <Flex gap="md" className='items-center'>
                <SiGoogleanalytics className="size-3 text-gray-600" />
                <Text className="text-xs">Google Analytics (Read Only)</Text>
              </Flex>
              <Flex gap="md" className='items-center'>
                <SiGooglesearchconsole className="size-3 text-gray-600" />
                <Text className="text-xs">Google Search Console (Read Only)</Text>
              </Flex>
            </SmallGapSection>
            <SmallGapSection>
              <Heading level={4} className="text-xs">Property ID:</Heading>
              <Input
                disabled={isLoading || !!googleData}
                type="text"
                placeholder="Property ID"
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
              />
            </SmallGapSection>
            <Button
              type="submit"
              disabled={isLoading || !!googleData}
              variant="secondary"
              className="w-full text-center justify-center"
            >
              {googleData ? 'Connected' : 'Connect'}
            </Button>
          </IntegrationBody>
        </LoginForm>
      </IntegrationCard>
    </Layout>
  )
}

export default IntegrationsSettings
