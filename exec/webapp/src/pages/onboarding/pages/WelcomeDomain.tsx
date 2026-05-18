import { styled } from '@chatrank/styled'
import { Heading, Input, Button, Text, Flex, Favicon } from '@chatrank/ui-kit'
import { useMemo, useState } from 'react'
import { useTrpc } from '@/infra/trpc'
import { Globe } from 'iconoir-react'
import { useBrandAndOrganization, useMe } from '@/services/session/useSession'
import { Loader } from '@/pages/onboarding/common/Loader'
import { useOnboardingState } from '../state/useOnboardingState'

const Container = styled.form('w-full mt-24 pt-24 mb-24 flex flex-col items-start gap-1')

export const WelcomeDomain = () => {
  const trpc = useTrpc()
  const onboardingState = useOnboardingState()
  const { brand, reloadBrands } = useBrandAndOrganization()
  const me = useMe()
  const updateMetadata = trpc.brandMetadata.regenerateMetadata.useMutation()
  const updateBrandUrl = trpc.brands.updateBrandUrlAndRefreshMetadata.useMutation()
  const [domain, setDomain] = useState(brand.domain ?? '')
  const [pendingState, setPendingState] = useState<'none' | 'update-url'>('none')
  const parsedUrl = useMemo(() => {
    let url = null
    try {
      url = new URL(domain)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (e) { /* empty */ }

    if (!url) {
      try {
        url = new URL(`https://${domain}`)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (e) { /* empty */ }
    }

    if (url) {
      url = new URL(url.href.replace(url.pathname, ''))
    }

    if (url?.hostname.match(/\.[a-zA-Z]+$/)) {
      return url
    }

    return null
  }, [domain])
  const isValid = parsedUrl !== null

  if (pendingState === 'update-url') {
    return (
      <Loader message="Researching your brand..." />
    )
  }

  return (
    <Container
      onSubmit={async (e) => {
        e.preventDefault()
        if (!parsedUrl) {
          throw new Error('this should not happen, url guarded by validity check')
        }
        onboardingState.setStepPending()
        setPendingState('update-url')
        await updateBrandUrl.mutateAsync({ brandId: brand.id, url: parsedUrl.href })
        await updateMetadata.mutateAsync({ brandId: brand.id })
        await reloadBrands()
        onboardingState.goToNextStep()
      }}
    >
      <Heading className='mb-2'>{`Welcome ${me?.name}!`}</Heading>
      <Heading size="sm">Enter your Domain</Heading>
      <Text size="xs" className="text-gray-600 mb-2">We’ll read your website to understand your brand and generate insights for you.</Text>
      <Input
        leftIcon={<Favicon domain={parsedUrl?.hostname} alt="Domain" size='md' errorIcon={<Globe className="size-4" />} />}
        id="domain"
        name="domain"
        placeholder="https://nasa.gov"
        className="w-full"
        containerClassName='w-full'
        value={domain}
        required
        onChange={(e) => setDomain(e.target.value)}
      />
      <Flex
        gap="md"
        direction="horizontal"
        className="w-full justify-end mt-8"
      >
        <Button
          type="submit"
          size='lg'
          className="px-12"
          disabled={!isValid}
        >
          Next
          <Button.NavArrowRight />
        </Button>
      </Flex>
    </Container>
  )
}
  