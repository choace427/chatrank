import { useMemo } from 'react'
import { Table } from '@chatrank/ui-kit'
import { BrandRow } from './BrandRow'
import { useTrpc } from '@/infra/trpc'

type TopBrandsTableProps = {
  topic: string
  brandId: string
}

export function TopBrandsTable({ topic, brandId }: TopBrandsTableProps) {
  const trpc = useTrpc()
  const { data } = trpc.topics.loadTopic.useQuery({ topic, brandId })
  const toShow = useMemo(() => {
    if (!data) return []
    let toShow = data.topicTopBrands.brands.slice(0, 10)
    const selfBrand = data.topicTopBrands.brands.find(data => data.isSelfBrand)
    if (!toShow.find(brand => brand.isSelfBrand) && selfBrand) {
      toShow = [...toShow.slice(0, 9), selfBrand]
    }
    return toShow
  }, [data])
  return (
    <Table>
      <Table.Header>
        <Table.Row>
          <Table.HeaderCell>Brand</Table.HeaderCell>
          <Table.HeaderCell>Visibility</Table.HeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {toShow.map((brand) => (
          <BrandRow key={brand.brand} brand={brand} topicOrPrompt={topic} brandId={brandId} />
        ))}
      </Table.Body>
    </Table>
  )
}