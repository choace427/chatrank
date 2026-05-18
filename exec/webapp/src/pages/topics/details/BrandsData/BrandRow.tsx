import { useState, useMemo, Fragment } from 'react'
import { styled } from '@chatrank/styled'
import { Table, Flex, HealthBar } from '@chatrank/ui-kit'
import { NavArrowDown } from 'iconoir-react'
import { NewsForBrand } from './NewsForBrand'
import clsx from 'clsx'
import { useTrpc } from '@/infra/trpc'
import { Favicon } from '@chatrank/ui-kit'

const ResultNumber = styled.div('text-sm font-semibold text-gray-900')
const ResultPercentage = styled.div('text-xs font-bold text-gray-500')
const ResultSuffix = styled.div('text-xs text-gray-500 ml-1')

const ToggleButton = styled.button('p-1 hover:bg-gray-100 rounded-sm')
const ToggleIcon = styled(NavArrowDown)<{ open: boolean }>((props) => ({
  'w-4 h-4 transition-all': true,
  '-rotate-90': !props.open,
}), ['open'])

type BrandRowProps = {
  brand: { brand: string, occurrencePercentage: number, isSelfBrand: boolean },
  topicOrPrompt: string
  brandId: string
  promptId?: string
}

export function BrandRow({ brand, topicOrPrompt, brandId, promptId }: BrandRowProps) {
  const trpc = useTrpc()
  const [open, setOpen] = useState<boolean>(false)
  const { data } = trpc.brands.lookupBrand.useQuery({ name: brand.brand, referenceQuery: topicOrPrompt })
  const brandUrl = data?.url
  const scorePctStr = useMemo(() => {
    const value = Math.min(100, Math.max(0, brand.occurrencePercentage * 100))
    if ((value * 10) % 10 === 0) {
      return value.toFixed(0)
    }
    return value.toFixed(1)
  }, [brand.occurrencePercentage])
  return (
    <Fragment key={brand.brand}>
      <Table.Row className={clsx('w-full', brand.isSelfBrand && 'bg-orange-100')}>
        <Table.Cell>
          <Flex direction="horizontal" gap="md" className='items-center' data-url={brandUrl}>
            <ToggleButton onClick={() => setOpen(!open)}>
              <ToggleIcon open={open} />
            </ToggleButton>
            <Favicon domain={brandUrl} alt={brand.brand} size="sm" />
            {brand.brand}
          </Flex>
        </Table.Cell>
        <Table.Cell>
          <Flex direction="horizontal" className='items-baseline'>
            <HealthBar value={brand.occurrencePercentage} colorScale containerClassName="w-12 mr-4" />
            <ResultNumber>{scorePctStr}</ResultNumber>
            <ResultPercentage>%</ResultPercentage>
            <ResultSuffix>{`of Results`}</ResultSuffix>
          </Flex>
        </Table.Cell>
      </Table.Row>
      {open && (
        <Table.Row className='w-full'>
          <Table.Cell colSpan={2} className='w-full overflow-hidden'>
            <NewsForBrand brand={brand.brand} topic={topicOrPrompt} brandId={brandId} promptId={promptId} />
          </Table.Cell>
        </Table.Row>
      )}
    </Fragment>
  )
}