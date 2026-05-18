import { City, InputSearch, Trash, Hashtag } from 'iconoir-react'
import { PromptsList } from '@/components/data/prompts/PromptsList'
import { styled } from '@chatrank/styled'
import { Button, Card, Flex, Tabs, PageLayout, Heading, Text } from '@chatrank/ui-kit'
import { ScorePills } from './BrandsData/Score'
import { TopBrandsTable } from './BrandsData/TopBrandsTable'
import { AddPromptModal } from './AddPromptModal'
import { ContentSuggestions } from '@/components/content-suggestions/ContentSuggestions'
import { useTrpc } from '@/infra/trpc'
import { useParams } from 'react-router'
import { useBrandAndOrganization } from '@/services/session/useSession'
import { BigTrendLines } from '@/components/trend-lines/BigTrendLines'

const Title = styled.h1('text-3xl font-semibold text-gray-900 flex flex-row items-center gap-1')
const TitleContainer = styled.div('flex flex-col justify-start gap-3')
const TopTiles = styled.div('grid md:grid-cols-2 max-md:space-y-4 gap-4')


export function TopicDetails() {
  const { topic } = useParams()
  if (!topic) throw new Error('No topic')
  const trpc = useTrpc()
  const deletePrompt = trpc.prompts.deletePrompt.useMutation()
  const { brandId, brand } = useBrandAndOrganization()
  const { data } = trpc.topics.loadTopic.useQuery({ topic, brandId })
  const modelsGraph = trpc.charts.loadBigTrendGraph.useQuery({ brandId, cohort: 'model', topics: [topic] })
  const promptsGraph = trpc.charts.loadBigTrendGraph.useQuery({ brandId, cohort: 'prompt', topics: [topic] })

  return (
    <PageLayout.Container>
      <PageLayout.PageHeader className="mb-0">
        <PageLayout.HeaderTop>
          <PageLayout.HeaderTitleContainer>
            <PageLayout.BackButton to={`/b/${brandId}/topics`}>
              Back to Topics
            </PageLayout.BackButton>
            <TitleContainer>
              <Title>
                <Hashtag className="w-6 h-6" />
                {topic}
              </Title>
              <ScorePills
                topicTopBrands={data?.topicTopBrands}
                competitiveScores={data?.competitiveScores}
              />
            </TitleContainer>
          </PageLayout.HeaderTitleContainer>
          <AddPromptModal topic={topic} />
        </PageLayout.HeaderTop>
      </PageLayout.PageHeader>
      <Flex direction="vertical" gap="md" className="mt-6">
        <TopTiles>
          <BigTrendLines
            // variant="flat"
            title="Model Visibility"
            subtitle={`How often ${brand.name} is included in top results`}
            data={modelsGraph}
            dataType="percentage"
            entityType="model"
          />
          <BigTrendLines
            // variant="flat"
            title="Prompt Visibility"
            subtitle={`How often ${brand.name} is included in top results`}
            data={promptsGraph}
            dataType="percentage"
            entityType="prompt"
          />
        </TopTiles>
        <div className="space-y-2 pl-2 mt-6">
          <Heading level={5} size="sm">
            Content Suggestions
          </Heading>
          <Text className="text-xs text-gray-600">Improve your rank with targeted content</Text>
          <ContentSuggestions topic={topic} />
        </div>
        <Tabs
          tabs={[
            {
              key: 'ranked',
              icon: City,
              label: 'Ranked Competitors',
              content: (
                <Card className='overflow-hidden'>
                  <TopBrandsTable topic={topic} brandId={brandId} />
                </Card>
              )
            },
            {
              key: 'prompts',
              icon: InputSearch,
              label: 'Tracked Prompts',
              content: (
                <PromptsList
                  topic={topic}
                  emptyState={() => (
                    <span>No prompts found</span>
                  )}
                  actions={(prompt) => (
                    <Button variant="tertiary" onClick={async () => {
                      const val = confirm('Are you sure you want to delete this prompt?')
                      if (!val) return
                      await deletePrompt.mutateAsync({ brandId: brandId, promptId: prompt.id })
                      window.location.reload()
                    }}>
                      <Trash className="w-4 h-4" />
                      Delete
                    </Button>
                  )}
                />
              )
            }
          ]}
        />
      </Flex>
    </PageLayout.Container>
  )
}