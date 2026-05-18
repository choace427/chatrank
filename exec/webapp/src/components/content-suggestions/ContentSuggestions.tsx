import { useSnapshotDate } from '@/state/hooks/useSnapshotDate'
import { trpc } from '@/infra/trpc'
import { styled } from '@chatrank/styled'
import { Heading, Text, Flex, Button } from '@chatrank/ui-kit'
import { sentenceCase } from '../../util/sentenceCase'
import { TemplateSelectorDialog, TemplateSelectorDialogProps } from '@/pages/templates/selector-dialog/TemplateSelectorDialog'
import { SparksSolid, ArrowRight } from 'iconoir-react'
import { contentTaxonomies } from '@chatrank/interface'
import { useState } from 'react'
import { useBrandAndOrganization } from '@/services/session/useSession'

const startsWithVowel = (str: string) => ['a', 'e', 'i', 'o'].includes(str[0])

type ContentSuggestionsProps = {
  topic?: string
  promptId?: string
  brandId: string
  snapshotDate: string
}

const Highlight = styled.em('font-bold bg-info text-info-content px-1 py-0.5 rounded')

type ModalState = { open: false } | {
  open: true,
  filter: TemplateSelectorDialogProps['defaultTemplateSelectorFilters'],
}

const ContentSuggestionsInner = ({ topic, promptId, brandId, snapshotDate }: ContentSuggestionsProps) => {
  const [modalState, setModalState] = useState<ModalState>({ open: false })
  const { data: topCategories } = trpc.suggestions.loadTopCitationCategories.useQuery({
    brandId,
    date: snapshotDate,
    topic,
    promptId,
    sourceTypes: ['brand'],
    contentFormats: contentTaxonomies.TaxonomyKnownKeys.ContentFormat,
    contentPlacements: contentTaxonomies.TaxonomyKnownKeys.ContentPlacement,
    limit: 3,
  })
  return (
    <div>
      <TemplateSelectorDialog
        open={modalState.open}
        setOpen={(value: boolean) => setModalState(value ? { open: true, filter: undefined } : { open: false })}
        defaultTemplateSelectorFilters={modalState.open ? modalState.filter : undefined}
      />
      <div className="flex flex-row overflow-x-auto gap-2 -ml-2 pb-1">
        {topCategories?.results?.map((category, i) => (
          <button
            key={i}
            onClick={() => setModalState({ open: true, filter: { contentFormats: [category.contentFormat], contentPlacements: [category.contentPlacement], contentSourceTypes: ['brand'] } })}
            className="w-[15em] shrink-0 space-y-2 flex flex-col bg-transparent hover:bg-gray-100 cursor-pointer border border-dashed border-gray-400 p-4 rounded text-left"
          >
            <Heading level={6} size="sm">
              Write {startsWithVowel(category.contentFormat) ? 'an' : 'a'} <Highlight>{sentenceCase(category.contentFormat)}</Highlight> post for a <Highlight>{sentenceCase(category.contentPlacement.endsWith(' page') ? category.contentPlacement.slice(0, -5) : category.contentPlacement)}</Highlight> page
            </Heading>
            <div className="grow shrink w-full block" />
            <Flex direction="horizontal" className="items-center gap-2">
              <SparksSolid className="w-3 h-3 mr-2 text-gray-600" />
              <Text className="text-xs text-gray-600">Used in {Math.round(category.count / (topCategories?.total || 1) * 100)}% of citations</Text>
            </Flex>
          </button>
        ))}
        <Flex direction="horizontal" className="items-center gap-2">
          <Button.Link to={`/b/${brandId}/templates`} variant="tertiary" size="lg" className="shrink-0">
            <ArrowRight className="size-10 p-3" />
          </Button.Link>
        </Flex>
      </div>
    </div>
  )
}

export const ContentSuggestions = (props: Omit<ContentSuggestionsProps, 'brandId' | 'snapshotDate'>) => {
  const { brand } = useBrandAndOrganization()
  const snapshotDate = useSnapshotDate()
  if (!brand || !snapshotDate) {
    return null
  }
  return (
    <ContentSuggestionsInner {...props} brandId={brand.id} snapshotDate={snapshotDate} />
  )
}
  