import { styled } from '@chatrank/styled'
import { Heading, Text, MultiSelect, Animation, Flex, Icons } from '@chatrank/ui-kit'
import { util } from '@chatrank/ui-kit'
import { useTrpc } from '@/infra/trpc'
import { contentTaxonomies } from '@chatrank/interface'
import { Dispatch, SetStateAction, useMemo, useState } from 'react'
import { TemplateTitle as CommonTitle } from '../common/TemplateTitle'
import { DesignPencil, Navigator, Globe, NavArrowRight } from 'iconoir-react'

const Container = styled.div('flex flex-col gap-4 w-80 h-full')
const TemplateCardsContainer = styled.div('flex flex-col w-full h-full shrink grow space-y-2 overflow-y-scroll')
const TemplateCard = styled.button<{ selected: boolean }>(({ selected }) => ({
  'group flex flex-row items-center gap-1 border border-gray-200 rounded p-2 cursor-pointer text-left': true,
  'bg-gray-200 text-gray-900': selected,
  'hover:bg-gray-200': true
}))
const TemplateLeft = styled.div('flex flex-col gap-0.5 pl-1 shrink grow')
const TemplateNavIcon = styled(NavArrowRight)('opacity-0 group-hover:opacity-100 -translate-x-0.5 group-hover:translate-x-0.5 transition-transform shrink-0 grow-0')
const TemplateTitle = styled(CommonTitle)('text-xs ml-0 font-semibold')
const TemplateDescription = styled.div('text-xs ml-0 text-base-content/70')
const FiltersBar = styled.div('grid grid-cols-3 gap-2')
const FiltersContainer = styled.div('space-y-2')
const EmptyStateContainer = styled.div('flex flex-col items-center justify-center pt-8')
const ResetButtonLink = styled.button('text-gray-500 hover:text-gray-700 hover:underline cursor-pointer')
const FilteExplainersSection = styled.div('space-y-2 pt-8')
const FilterExplainer = styled.div('')
const FilterExplainerSectionTitle = styled(Heading, { level: 6 })('text-xs ml-0 font-semibold')
const FilterExplainerBody = styled.div('text-xs ml-0 flex flex-col gap-1 border border-dashed rounded p-2')
const FilterExplainerName = styled.span('font-semibold')
const LoadingStateContainer = styled.div('flex flex-col items-center justify-center pt-8')

export type DefaultFilters = {
  contentFormats?: contentTaxonomies.ContentFormat[]
  contentPlacements?: contentTaxonomies.ContentPlacement[]
  contentSourceTypes?: contentTaxonomies.ContentSourceType[]
}

type TemplateBrowserSidecarProps = {
  defaultFilters?: DefaultFilters
  selectedTemplateId: string | null
  onSelect: Dispatch<SetStateAction<string | null>>
  supportsAi: boolean
}

export const TemplateBrowserSidecar = ({ defaultFilters, selectedTemplateId, onSelect, supportsAi }: TemplateBrowserSidecarProps) => {
  const trpc = useTrpc()
  const [selectedTemplateFormats, setSelectedTemplateFormats] = useState<contentTaxonomies.ContentFormat[]>(defaultFilters?.contentFormats ?? [])
  const [selectedTemplatePlacements, setSelectedTemplatePlacements] = useState<contentTaxonomies.ContentPlacement[]>(defaultFilters?.contentPlacements ?? [])
  const [selectedTemplateSourceTypes, setSelectedTemplateSourceTypes] = useState<contentTaxonomies.ContentSourceType[]>(defaultFilters?.contentSourceTypes ?? [])
  const { data, isLoading } = trpc.templates.searchTemplates.useQuery({
    query: '',
    contentFormats: selectedTemplateFormats,
    contentPlacements: selectedTemplatePlacements,
    contentSourceTypes: selectedTemplateSourceTypes,
  })
  const templates = data || []
  const aiHoverGroup = util.useHoverGroup()
  const filterDescriptions = useMemo(() => {
    if (!defaultFilters || !defaultFilters.contentFormats || !defaultFilters.contentPlacements || !defaultFilters.contentSourceTypes) {
      return []
    }
    if (defaultFilters.contentFormats.length !== 1 || defaultFilters.contentPlacements.length !== 1 || defaultFilters.contentSourceTypes.length !== 1) {
      return []
    }
    return [
      { section: 'Content Format', ...contentTaxonomies.Taxonomies.ContentFormat[defaultFilters.contentFormats[0]] },
      { section: 'Content Placement', ...contentTaxonomies.Taxonomies.ContentPlacement[defaultFilters.contentPlacements[0]] },
      { section: 'Content Source Type', ...contentTaxonomies.Taxonomies.ContentSourceType[defaultFilters.contentSourceTypes[0]] }
    ]
  }, [defaultFilters])

  return (
    <Container>
      <Heading level={3}>Templates</Heading>
      <FiltersContainer>
        <Flex direction="horizontal" className='flex items-center justify-between'>
          <Heading level={6} className="flex items-center gap-1 text-gray-500 text-xs">
            Filters
          </Heading>
          <button
            className="flex items-center gap-1 text-gray-500 text-xs hover:text-gray-700 hover:underline cursor-pointer"
            onClick={() => {
              setSelectedTemplateFormats([])
              setSelectedTemplatePlacements([])
              setSelectedTemplateSourceTypes([])
            }}
          >
            <span>
              Clear
            </span>
          </button>
        </Flex>
        <FiltersBar>
          <MultiSelect
            dropdownTitle="Content Format"
            options={contentTaxonomies.TaxonomyKeys.ContentFormat.map(formatKey => ({
              value: formatKey,
              label: contentTaxonomies.Taxonomies.ContentFormat[formatKey].name,
              description: contentTaxonomies.Taxonomies.ContentFormat[formatKey].description
            }))}
            value={selectedTemplateFormats}
            onChange={setSelectedTemplateFormats}
            title={<DesignPencil className="w-4 h-4 mx-auto" />}
          />
          <MultiSelect
            dropdownTitle="Content Placement"
            options={contentTaxonomies.TaxonomyKeys.ContentPlacement.map(formatKey => ({
              value: formatKey,
              label: contentTaxonomies.Taxonomies.ContentPlacement[formatKey].name,
              description: contentTaxonomies.Taxonomies.ContentPlacement[formatKey].description
            }))}
            value={selectedTemplatePlacements}
            onChange={setSelectedTemplatePlacements}
            title={<Navigator className="w-4 h-4 mx-auto" />}
          />
          <MultiSelect
            dropdownTitle="Content Source Type"
            options={contentTaxonomies.TaxonomyKeys.ContentSourceType.map(formatKey => ({
              value: formatKey,
              label: contentTaxonomies.Taxonomies.ContentSourceType[formatKey].name,
              description: contentTaxonomies.Taxonomies.ContentSourceType[formatKey].description
            }))}
            value={selectedTemplateSourceTypes}
            onChange={setSelectedTemplateSourceTypes}
            title={<Globe className="w-4 h-4 mx-auto" />}
          />
        </FiltersBar>
      </FiltersContainer>
      <TemplateCardsContainer>
        {supportsAi && (
          <TemplateCard selected={'ai' === selectedTemplateId} onClick={() => onSelect('ai')} ref={aiHoverGroup.ref}>
            <Animation.AiBlob className="size-8" playing={aiHoverGroup.hovered} />
            <TemplateLeft>
              <TemplateTitle>AI</TemplateTitle>
              <TemplateDescription>Generate template with AI</TemplateDescription>
            </TemplateLeft>
            <TemplateNavIcon />
          </TemplateCard>
        )}
        {isLoading && (
          <LoadingStateContainer>
            <Icons.LoadingSpinner />
          </LoadingStateContainer>
        )}
        {!isLoading && templates.length === 0 && (
          <>
            <EmptyStateContainer>
              <Heading level={6}>No templates found</Heading>
              <Text>
                <ResetButtonLink
                  onClick={() => {
                    setSelectedTemplateFormats([])
                    setSelectedTemplatePlacements([])
                    setSelectedTemplateSourceTypes([])
                  }}>
                  Reset your filters
                </ResetButtonLink>
              </Text>
            </EmptyStateContainer>
            {filterDescriptions.length > 0 && (
              <FilteExplainersSection>
                <Heading level={6}>Your current filters</Heading>
                {filterDescriptions.map((filter, i) => (
                  <FilterExplainer key={i}>
                    <FilterExplainerSectionTitle>
                      {filter.section}
                    </FilterExplainerSectionTitle>
                    <FilterExplainerBody>
                      <FilterExplainerName>{filter.name}</FilterExplainerName>
                      <Text>{filter.description}</Text>
                    </FilterExplainerBody>
                  </FilterExplainer>
                ))}
              </FilteExplainersSection>
            )}
          </>
        )}
        {templates.map(template => (
          <TemplateCard key={template.id} selected={template.id === selectedTemplateId} onClick={() => onSelect(template.id)}>
            <TemplateLeft>
              <TemplateTitle noColor>{template.name}</TemplateTitle>
              <TemplateDescription>{template.description}</TemplateDescription>
            </TemplateLeft>
            <TemplateNavIcon />
          </TemplateCard>
        ))}
      </TemplateCardsContainer>
    </Container>
  )
}
