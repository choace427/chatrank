import { useNavigate } from 'react-router'
import { useEffect, useState } from 'react'

import { Button, Input, toast } from '@chatrank/ui-kit'
import { useBrandAndOrganization } from '@/services/session/useSession'
import { useTrpc } from '~/infra/trpc'


export const BrandSettings = () => {
  const { brand } = useBrandAndOrganization()
  const trpc = useTrpc()
  const mutation = trpc.brands.updateBrand.useMutation()
  const deleteMutation = trpc.brands.deleteBrand.useMutation()
  const navigate = useNavigate()
  const isSubmitting = mutation.isPending

  const [name, setName] = useState(brand.name)
  const [domain, setDomain] = useState(brand.domain ?? '')
  const [imageUri, setImageUri] = useState(brand.imageUri || '')

  useEffect(() => {
    setName(brand.name)
    setDomain(brand.domain ?? '')
    setImageUri(brand.imageUri ?? '')
  }, [brand])

  return (
    <form
      // Force a re-render to ensure data doesn't stay between brands
      key={brand.id}
      onSubmit={async (e) => {
        e.preventDefault()
        await mutation.mutateAsync({
          brandId: brand.id,
          name,
          imageUri,
          domain,
          currentSnapshotDate: brand.currentSnapshotDate,
        })
        toast.success('Settings saved successfully')
        window.location.reload()
      }}
    >
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Brand Name</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Enter brand name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Domain</label>
          <Input
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Enter domain"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Image URI</label>
          <Input
            value={imageUri}
            onChange={(e) => setImageUri(e.target.value)}
            placeholder="Enter image URI"
          />
        </div>

        <div className="pt-4 flex justify-end items-center gap-2">
          <Button
            type="button"
            variant="danger-secondary"
            disabled={isSubmitting}
            onClick={async () => {
              if (window.confirm('Are you sure you want to delete this brand? This action cannot be undone.')) {
                await deleteMutation.mutateAsync({ brandId: brand.id })
                navigate(`/`)
              }
            }}
          >
            Delete Brand
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </form>
  )
}
