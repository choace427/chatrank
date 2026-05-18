import { useParams } from 'react-router'
import { styled } from '@chatrank/styled'
import { Icons, PageLayout } from '@chatrank/ui-kit'
import { Copy, NavArrowDown, NavArrowUp } from 'iconoir-react'
import { useState } from 'react'
import { useTrpc } from '@/infra/trpc'
import { util } from '@chatrank/ui-kit'

const LoaderContainer = styled.div('flex flex-col items-center justify-center h-12')
const Body = styled.div('mt-6 max-w-4xl')
const CodeContainer = styled.div('relative mt-4 rounded-lg border border-gray-200 bg-gray-50')
const CodeWrapper = styled.div<{ expanded: boolean }>(({ expanded }) => 
  `relative ${expanded ? '' : 'max-h-[400px] overflow-hidden'}`
, ['expanded'])
const CodeContent = styled.pre('p-6 text-sm text-gray-600 font-mono whitespace-pre-wrap leading-relaxed')
const CopyButton = styled.button('absolute top-3 right-3 p-2 rounded-md hover:bg-white/50 transition-colors group')
const CopyIcon = styled(Copy)('h-4 w-4 text-gray-400 group-hover:text-orange-500')
const ShowMoreButton = styled.button('absolute bottom-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-2 rounded-full bg-white border border-gray-200 shadow-sm flex items-center gap-2 text-sm text-gray-600 hover:border-orange-500 hover:text-orange-500 transition-colors group')
const Gradient = styled.div('absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-gray-50 to-transparent pointer-events-none')


export const LLMsTxtFile = () => {
  const tprc = useTrpc()
  const { brandId } = useParams()
  if (!brandId) {
    throw new Error('No brandId')
  }
  const { data, isLoading } = tprc.llmTxt.loadLLMsTxt.useQuery({ brandId })
  const [expanded, setExpanded] = useState(false)
  
  return (
    <PageLayout.Container>
      <PageLayout.PageHeader>
        <PageLayout.HeaderTop>
          <PageLayout.HeaderTitleContainer>
            <PageLayout.BackButton to={`/b/${brandId}/llm-txt`}>
              Back to LLMs.txt
            </PageLayout.BackButton>
            <PageLayout.Title>LLMs.txt</PageLayout.Title>
          </PageLayout.HeaderTitleContainer>
        </PageLayout.HeaderTop>
      </PageLayout.PageHeader>
      <Body>
        <CodeContainer>
          {isLoading && (
            <CodeWrapper expanded>
                <CodeContent>
                  <LoaderContainer>
                    <Icons.LoadingSpinner className="w-6 h-6 text-gray-500" />
                  </LoaderContainer>
                </CodeContent>
              </CodeWrapper>
          )}
          {data && (
            <>
              <CodeWrapper expanded={expanded}>
                <CodeContent>{data}</CodeContent>
                {!expanded && <Gradient />}
              </CodeWrapper>
              <ShowMoreButton onClick={() => setExpanded(!expanded)}>
                {expanded ? (
                  <>
                    Show less <NavArrowUp className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    Show more <NavArrowDown className="h-4 w-4" />
                  </>
                )}
              </ShowMoreButton>
              <CopyButton onClick={() => util.copyText(data)} title="Copy to clipboard">
                <CopyIcon />
              </CopyButton>
            </>
          )}
        </CodeContainer>
      </Body>
    </PageLayout.Container>
  )
}
