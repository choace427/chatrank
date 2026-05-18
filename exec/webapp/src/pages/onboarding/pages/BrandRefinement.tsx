import { styled } from '@chatrank/styled'
import { Heading, Favicon, Flex, Button, Text } from '@chatrank/ui-kit'
import { useState, useEffect, useMemo } from 'react'
import { useTrpc } from '@/infra/trpc'
import { useBrandAndOrganization } from '@/services/session/useSession'
import { SubmitButtonWrapper } from '@/pages/onboarding/common/NextButton'
import { Loader } from '../common/Loader'
import { InfoCircle } from 'iconoir-react'
import { useOnboardingState } from '../state/useOnboardingState'

const Container = styled.form('w-full pt-24 mb-24 relative')
const SiteLink = styled.a('px-1 py-0.5 text-xs rounded border border-dashed border-gray-500 text-gray-500 hover:text-gray-800 hover:border-gray-800 transition-colors')

const MetadataText = styled.textarea('text-xs resize-none w-full p-2 max-h-24 overflow-y-auto rounded border border-gray-500 border-dashed')
const MetadataInput = styled.input('text-xs resize-none w-full p-2 max-h-24 overflow-y-auto rounded border border-gray-500 border-dashed')
const Select = styled.select('border rounded w-full p-2 pr-5 border-gray-500 border-dashed appearance-none text-xs')
const Notice = styled.div('flex items-center gap-3 mt-8 p-3 border border-blue-500 rounded text-xs text-blue-500 bg-blue-50')

export const BrandRefinement = () => {
  const trpc = useTrpc()
  const { brand, reloadBrands } = useBrandAndOrganization()
  const metadata = trpc.brandMetadata.loadMetadata.useQuery({ brandId: brand.id })
  const updateMetadata = trpc.brandMetadata.updateMetadata.useMutation()
  const updateBrand = trpc.brands.updateBrand.useMutation()
  const onboardingState = useOnboardingState()
  const [pendingState, setPendingState] = useState<'none' | 'updating-brand'>('none')

  const [brandName, setBrandName] = useState(brand.name)
  const [description, setDescription] = useState('')
  const [classification, setClassification] = useState<string>('')
  const [locality, setLocality] = useState('')
  const [location, setLocation] = useState('')
  const [targetAudiences, setTargetAudiences] = useState('')
  const [niches, setNiches] = useState('')
  const [verticals, setVerticals] = useState('')

  useEffect(() => {
    if (!metadata.data) return
    setBrandName(brand.name)
    setDescription(metadata.data.description ?? '')
    setClassification(metadata.data.classification ?? '')
    setLocality(metadata.data.locality ?? '')
    setLocation(metadata.data.location ?? '')
    setTargetAudiences(metadata.data.targetAudiences?.join(', ') ?? '')
    setNiches(metadata.data.niches?.join(', ') ?? '')
    setVerticals(metadata.data.verticals?.join(', ') ?? '')
  }, [metadata.data, brand.name])

  const formData = useMemo(() => ({
    description,
    classification,
    locality,
    location: locality === 'global' ? null : location,
    targetAudiences: targetAudiences.split(',').map(s => s.trim()).filter(Boolean),
    niches: niches.split(',').map(s => s.trim()).filter(Boolean),
    verticals: verticals.split(',').map(s => s.trim()).filter(Boolean)
  }), [description, classification, locality, location, targetAudiences, niches, verticals])

  if (pendingState === 'updating-brand') {
    return (
      <Loader message="Updating brand..." />
    )
  }

  return (
    <Container
      onSubmit={async (e) => {
        e.preventDefault()
        onboardingState.setStepPending()
        setPendingState('updating-brand')

        // save metadata
        if (brandName !== brand.name) {
          await updateBrand.mutateAsync({ brandId: brand.id, name: brandName })
        }
        await updateMetadata.mutateAsync({
          brandId: brand.id,
          metadata: formData,
        })
        await reloadBrands()
        onboardingState.goToNextStep()
      }}
    >
      <Flex direction="horizontal" gap="md" className='items-center justify-start'>
        <Favicon domain={brand.domain} alt="Domain" size="xl" className='shrink-0' />
        <div>
          <Heading size="xl" className="-mb-1">{brandName}</Heading>
          <SiteLink href={`https://${brand.domain}`} target="_blank">{brand.domain}</SiteLink>
        </div>
      </Flex>
      <Notice>
        <InfoCircle className="size-5 shrink-0" />
        ChatRank uses the same models as ChatGPT to interpret information from your website. If you find that the information is not accurate, please contact us for
        assistance and insights into how you can improve your brand's representation.
      </Notice>
      <Heading size="sm" className="mt-8">Brand Name</Heading>
      <Text size="xs" className="text-gray-500 mb-1">This is the name that will be displayed in the app, as well as your LLM.txt and all public facing assets</Text>
      <MetadataInput value={brandName} onChange={(e) => setBrandName(e.target.value)} />
      <Heading size="sm" className="mt-8">Description</Heading>
      <Text size="xs" className="text-gray-500 mb-1">An opinionated description of your brand that will be used to inform our AI tools on how to best represent your brand.</Text>
      <MetadataText className="h-24" value={description} onChange={(e) => setDescription(e.target.value)} />
      <Heading size="sm" className="mt-8">Classification</Heading>
      <Text size="xs" className="text-gray-500 mb-1">Select the type of brand.</Text>
      <Select
        value={classification}
        onChange={(e) => setClassification(e.target.value)}
        required
      >
        <option value="product">Product</option>
        <option value="event">Event</option>
        <option value="organization">Organization</option>
        <option value="other">Other</option>
      </Select>
      <Heading size="sm" className="mt-8">Location</Heading>
      <Text size="xs" className="text-gray-500 mb-1">The kind of location and the location of your brand will help us target your tracking and recommendations.</Text>
      <Flex direction="horizontal" gap="md">
        <Select
          value={locality}
          onChange={(e) => {
            setLocality(e.target.value)
            if (e.target.value === 'global') {
              setLocation('')
            }
          }}
        >
          <option value="">Select locality</option>
          <option value="local">Local</option>
          <option value="national">National</option>
          <option value="global">Global</option>
        </Select>
        <MetadataInput
          value={locality === 'global' ? 'Location not applicable for global brands' : location}
          disabled={locality === 'global'}
          onChange={(e) => setLocation(e.target.value)}
          className={locality === 'global' ? 'bg-gray-100 text-gray-500' : undefined}
        />
      </Flex>
      <Heading size="sm" className="mt-8">User or Buyer Description</Heading>
      <Text size="xs" className="text-gray-500 mb-1">Describe the demographics that represent your users or buyers as a comma separated list.</Text>
      <MetadataText value={targetAudiences} onChange={(e) => setTargetAudiences(e.target.value)} />
      <Heading size="sm" className="mt-8">Product or Offering Niches</Heading>
      <Text size="xs" className="text-gray-500 mb-1">Describe the niches that your brand represents as a comma separated list.</Text>
      <MetadataText value={niches} onChange={(e) => setNiches(e.target.value)} />
      <Heading size="sm" className="mt-8">Industry and Verticals</Heading>
      <Text size="xs" className="text-gray-500 mb-1">Describe the industries and verticals that your brand represents as a comma separated list.</Text>
      <MetadataText value={verticals} onChange={(e) => setVerticals(e.target.value)} />
      <SubmitButtonWrapper>
        <Button
          type="submit"
          className="w-full justify-center"
          size='lg'
        >
          Save Brand Details
        </Button>
      </SubmitButtonWrapper>
    </Container>
  )
}
