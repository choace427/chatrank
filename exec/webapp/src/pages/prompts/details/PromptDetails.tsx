import { Card, Table, Flex, PageLayout, Heading, Text } from '@chatrank/ui-kit'
import { useMemo } from 'react'
import { BrandRow } from '../../topics/details/BrandsData/BrandRow'
import { ContentSuggestions } from '../../../components/content-suggestions/ContentSuggestions'
import { ScorePills } from '../../topics/details/BrandsData/Score'
import { useTrpc } from '~/infra/trpc'
import { useBrandAndOrganization } from '~/services/session/useSession'
import { useParams } from 'react-router'

export function PromptDetails() {
  const trpc = useTrpc()
  const { promptId } = useParams()
  const { brand } = useBrandAndOrganization()
  const brandId = brand.id
  if (!promptId) {
    throw new Error('No promptId')
  }
  const { data: promptData } = trpc.prompts.loadPrompt.useQuery({ brandId, promptId })
  const { data: topBrandsData } = trpc.prompts.loadPromptTopBrands.useQuery({ brandId, promptId })
  const { data: competitiveScores } = trpc.prompts.loadPromptCompetitiveScores.useQuery({ brandId, promptId })

  const toShow = useMemo(() => {
    let toShow = topBrandsData?.brands.slice(0, 10) ?? []
    const selfBrand = topBrandsData?.brands.find(data => data.isSelfBrand)
    if (!toShow.find(brand => brand.isSelfBrand) && selfBrand) {
      toShow = [...toShow.slice(0, 9), selfBrand]
    }
    return toShow
  }, [topBrandsData])

  return (
    <PageLayout.Container>
      <PageLayout.PageHeader>
        <PageLayout.HeaderTop>
          <PageLayout.HeaderTitleContainer>
            <PageLayout.BackButton to={`/b/${brandId}/prompts`}>
              Back to Prompts
            </PageLayout.BackButton>
            <PageLayout.TitleContainer>
              <PageLayout.Title className="italic">                
                {`“${promptData?.prompt}”`}
              </PageLayout.Title>
              <ScorePills topicTopBrands={topBrandsData} competitiveScores={competitiveScores} />
            </PageLayout.TitleContainer>
          </PageLayout.HeaderTitleContainer>
        </PageLayout.HeaderTop>
      </PageLayout.PageHeader>
      <Flex direction="vertical" gap="xl">
        <div className="space-y-2 pl-2">
          <Heading level={5} size="sm">Content Suggestions</Heading>
          <Text className="text-xs text-gray-600">Improve your rank with targeted content</Text>
          <ContentSuggestions promptId={promptId} />
        </div>
        <div className="space-y-4">
          <Heading>
            Competitors
          </Heading>
          <Card>
            {promptData && topBrandsData && (
              <Table>
                <Table.Header>
                  <Table.Row>
                    <Table.HeaderCell>Brand</Table.HeaderCell>
                    <Table.HeaderCell>Visibility</Table.HeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {toShow.map((brand) => (
                    <BrandRow
                      key={brand.brand}
                      brandId={brandId}
                      brand={brand}
                      topicOrPrompt={promptData?.prompt}
                      promptId={promptId}
                    />
                  ))}
                </Table.Body>
              </Table>
            )}
          </Card>
        </div>
      </Flex>
    </PageLayout.Container>
  )
}