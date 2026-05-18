import { Button, Input, toast } from '@chatrank/ui-kit'
import { styled } from '@chatrank/styled'
import { useTrpc } from '@/infra/trpc'
import { useBrandAndOrganization } from '~/services/session/useSession'
import { useEffect, useMemo, useState } from 'react'

const Textarea = styled.textarea('p-2 border rounded w-full resize-none h-32')
const Select = styled.select('border rounded w-full p-2')

export const AIContextSettings = () => {
  const trpc = useTrpc()
  const { brand }= useBrandAndOrganization()
  const { data: brandMetadata } = trpc.brandMetadata.loadMetadata.useQuery({ brandId: brand.id })

  const updateMutation = trpc.brandMetadata.updateMetadata.useMutation()
  const regenerateMutation = trpc.brandMetadata.regenerateMetadata.useMutation()

  const [classification, setClassification] = useState('')
  const [description, setDescription] = useState('')
  const [locality, setLocality] = useState('')
  const [location, setLocation] = useState('')
  const [nichesString, setNichesString] = useState('')
  const niches = useMemo(() => nichesString.split(',').map(c => c.trim()).filter(Boolean), [nichesString])
  const [targetAudiencesString, setTargetAudiencesString] = useState('')
  const targetAudiences = useMemo(() => targetAudiencesString.split(',').map(c => c.trim()).filter(Boolean), [targetAudiencesString])
  const [verticalsString, setVerticalsString] = useState('')
  const verticals = useMemo(() => verticalsString.split(',').map(c => c.trim()).filter(Boolean), [verticalsString])
  const [submitting, setSubmitting] = useState(false)

  // Update state when brandMetadata changes
  useEffect(() => {
    if (brandMetadata) {
      setClassification(brandMetadata.classification)
      setDescription(brandMetadata.description)
      setLocality(brandMetadata.locality)
      setLocation(brandMetadata.location ?? '')
      setNichesString(brandMetadata.niches.join(', '))
      setTargetAudiencesString(brandMetadata.targetAudiences.join(', '))
      setVerticalsString(brandMetadata.verticals.join(', '))
    }
  }, [brandMetadata])

  return (
    <form
      key={brand.id}
      onSubmit={async (e) => {
        e.preventDefault()
        setSubmitting(true)
        await updateMutation.mutateAsync({
          brandId: brand.id,
          metadata: {
            ...brandMetadata,
            classification,
            description,
            locality,
            location,
            niches,
            targetAudiences,
            verticals,
          }
        })
        setSubmitting(false)
        toast.success('Settings saved successfully')
      }}
    >
      <div className="space-y-6">
        {brandMetadata && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Classification</label>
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
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter description"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Locality</label>
              <Select
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
              >
                <option value="">Select locality</option>
                <option value="local">Local</option>
                <option value="national">National</option>
                <option value="global">Global</option>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Location</label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter location"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Niches</label>
              <Input
                value={nichesString}
                onChange={(e) => setNichesString(e.target.value)}
                placeholder="Enter niches"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Target Audiences</label>
              <Input
                value={targetAudiencesString}
                onChange={(e) => setTargetAudiencesString(e.target.value)}
                placeholder="Enter target audiences"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Verticals</label>
              <Textarea
                value={verticalsString}
                onChange={(e) => setVerticalsString(e.target.value)}
                placeholder="Enter verticals"
              />
            </div>
          </div>
        )}
        <div className="pt-4 flex justify-end items-center gap-2">
          <Button
            type="button"
            variant="danger-secondary"
            onClick={async () => {
              if (window.confirm('Are you sure you want to regenerate this brand? This action cannot be undone.')) {
                await regenerateMutation.mutateAsync({ brandId: brand.id })
              }
            }}
          >
            Regenerate
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </form>
  )
}
