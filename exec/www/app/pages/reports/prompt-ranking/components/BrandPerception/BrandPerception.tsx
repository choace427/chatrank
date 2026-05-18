import { useState, useEffect } from 'react'
import { SearchIcon, ChevronsUpDownIcon } from 'lucide-react'

import { styled } from '@chatrank/styled'
import { TightContainer, ExplainerTitle, ExplainerSubtitle, LeftRightLayout, NullSuspense } from '@chatrank/ui-kit'
import { usePrompt, useBrandName, useCompetitorBrand } from '~/pages/reports/prompt-ranking/hooks/userReportInputs'
import { compareBrandName } from '~/util/compareBrandName'
import { QualitySimilaritiesGraph } from './QualitySimilaritiesGraph'
import { PromptSelectorDialog } from '../RecommendedPrompts/PromptSelectorDialog'
import { useJumpToSection, useSectionRef } from '../../hooks/useSections';
import { useReportData } from '~/pages/reports/prompt-ranking/hooks/ReportAgentContext'


const CompareWithContainer = styled.div('w-full gap-2 mt-12 mb-8')
const CompareWithLabel = styled.label('block mb-2 text-sm font-semibold opacity-80')
const CompareWithSelectContainer = styled.div('group relative inline-flex flex-row items-center border border-gray-300 hover:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none')
const CompareWithSelect = styled.select('appearance-none outline-none bg-transparent pl-3 pr-7 py-2')
const SelectIcon = styled(ChevronsUpDownIcon)('absolute right-3 w-4 h-4 text-gray-400 group-hover:text-gray-600')

const tombstoneLoaders = [...new Array(10)].map((_, i) => i)

export const BrandPerception = () => {
  const [brandSelectorOpen, setBrandSelectorOpen] = useState(false)
  const prompt = usePrompt()
  const brandName = useBrandName()
  const [competitorBrand, setCompetitorBrand] = useCompetitorBrand()
  useEffect(() => {
    setCompetitorBrand(null)
  }, [prompt])
  const promptRankings = useReportData('promptRankings')
  const qualitySimilarity = useReportData('qualitySimilarity')
  const jumpTo = useJumpToSection()
  const sectionRef = useSectionRef<HTMLDivElement>('brand-perception')

  if (!prompt || !brandName) {
    return null
  }

  return (
    <>
      <TightContainer className="text-left px-6 max-lg:mt-12 lg:mx-auto lg:w-1/2">
        <div ref={sectionRef} />
        <LeftRightLayout>
          <LeftRightLayout.Left>
            <ExplainerTitle>Brand Perception</ExplainerTitle>
            <ExplainerSubtitle>
              AI models associate related concepts via embeddings, which can provide a score of <b>how associated a concept is with {brandName}</b>.
            </ExplainerSubtitle>
            <ExplainerSubtitle>
              Knowing this information can help you understand what types of blog posts, press, and or keywords would be best for your brand to improve it's placement on in the AI model's ranking.
            </ExplainerSubtitle>
            <ExplainerSubtitle>
              <span>The terms below are identified as impacting the prompt </span>
              <button
                className="inline-flex flex-row items-center ml-1 -mb-4 gap-2 font-semibold text-sm capitalize border border-2 px-2 py-1 border-indigo-500 rounded text-indigo-500 hover:shadow hover:shadow-indigo-200 cursor-pointer"
                onClick={() => setBrandSelectorOpen(true)}
              >
                <SearchIcon className="w-3 h-3"/>
                {prompt}
              </button>
            </ExplainerSubtitle>
            {brandSelectorOpen && (
              <PromptSelectorDialog
                open={brandSelectorOpen}
                onClose={() => {
                  setBrandSelectorOpen(false)
                  jumpTo('brand-perception')
                }}
              />
            )}
          </LeftRightLayout.Left>
          <LeftRightLayout.Right>
            <LeftRightLayout.RightImage
              className="mt-2"
              src="/img/perception.png"
              alt="Brand Perception"
            />
          </LeftRightLayout.Right>
        </LeftRightLayout>
      </TightContainer>
      <TightContainer className="mb-8">
        <NullSuspense values={{ promptRankings }}>
        {({ promptRankings }) => (
          <CompareWithContainer>
            <CompareWithLabel>
              Compare to:
            </CompareWithLabel>
            <CompareWithSelectContainer>
              <SelectIcon />
              <CompareWithSelect
                value={competitorBrand ?? ''}
                title="Select a brand to compare to"
                onChange={(e) => {
                  const competitorBrand = e.target.value
                  if (competitorBrand) {
                    setCompetitorBrand(competitorBrand)
                  }
                }}
              >
                <option value="" disabled>Select a brand to compare</option>
                {promptRankings[prompt]?.recommendations
                  .filter(r => !compareBrandName(r.name, brandName ?? ''))
                  .map(brand => (
                    <option key={brand.name}>{brand.name}</option>
                  )
                )}
              </CompareWithSelect>
            </CompareWithSelectContainer>
          </CompareWithContainer>
        )}
        </NullSuspense>
        <NullSuspense
          values={{ qualitySimilarity }}
          fallback={(
            <div>
              {tombstoneLoaders.map((idx) => (
                <div
                  key={idx}
                  className="lg:grid grid-cols-5 gap-x-10 gap-y-2 mt-10 place-content-center animate-pulse"
                >
                  <div className="col-span-3 max-lg:mb-2 max-lg:h-8 lg:flex lg:items-center">
                    <h4 className="opacity-80 bg-gray-200 rounded-md" style={{ height: '1.5em', width: '12em' }} />
                  </div>
                  <div className="col-span-2 relative h-8 lg:flex lg:items-center">
                    <div className="h-8 bg-gray-100 border border-2 border-gray-200 rounded-md absolute inset-0 w-full" /> 
                  </div>
                </div>
              ))}
            </div>
          )}
        >
          {({ qualitySimilarity }) => <QualitySimilaritiesGraph qualitySimilarity={qualitySimilarity} />}
        </NullSuspense>
        <p className="mt-6 opacity-60 italic text-xs">¹ A score of zero either means the AI does not associate the two or doesn’t know much about their relation.</p>
        <p className="mt-3 opacity-60 italic text-xs">² ECS (Embedding Cosine Similarity) is a measure of how similar two embedding vectors are. A score of 100 means the embedding vectors are identical, while a score of zero means they are completely different. Embedding vectors represent the concepts in the universe of the AI Model (OpenAI’s <code className='p-1 bg-gray-200 rounded-md'>embedding-3-large</code>).</p>
      </TightContainer>  
    </>
  )
}