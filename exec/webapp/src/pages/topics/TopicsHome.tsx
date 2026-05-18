import { styled } from '@chatrank/styled'
import { Card, Flex, Pill, Button, PageLayout, Masonry, CompactToggleBox } from '@chatrank/ui-kit'
import { List, ViewGrid, Plus, NavArrowRight } from 'iconoir-react'
import { capabilities } from '@chatrank/pricing'
import { Hashtag } from 'iconoir-react'
import { useState, useMemo } from 'react'
import { Link } from 'react-router'
import { Prompt } from '@/components/entities/Prompt'
import { useTrpc } from '@/infra/trpc'
import { useBrandAndOrganization } from '~/services/session/useSession'

import { CreateTopicDialog } from './CreateTopicDialog/CreateTopicDialog'

const TopicCard = styled(Card)('group transition-all duration-200')
const TopicTitle = styled.div('text-lg font-semibold flex items-center gap-1 text-gray-900 group-hover:text-primary grow-1 shrink-1')
const TopicTitleTitle = styled.div('grow-1 shrink-1 flex-1')
const TopicCount = styled.div('text-sm text-gray-500 whitespace-nowrap')
const PromptsList = styled.div('mt-4 flex flex-wrap gap-2')
const ArrowIcon = styled(NavArrowRight)('w-6 h-6 opacity-0 group-hover:opacity-100 transition-all transform duration-200 -translate-x-1 group-hover:translate-x-0 grow-0 shrink-0')
const ActionsRow = styled.div('flex items-center gap-1 mb-3 rounded-lg')

type ViewMode = 'grid' | 'list'

export function TopicsHome() {
  
  const trpc = useTrpc()
  const [viewMode, setViewMode] = useState<ViewMode>('grid')

  const { brandId, organization } = useBrandAndOrganization()
  const { data: topics } = trpc.topics.loadTopicsList.useQuery({ brandId })

  const canAddMoreTopics = useMemo(() => {
    const planLimit = capabilities.getTopicLimit(organization.plan)
    if (!planLimit) return false
    return planLimit > (topics?.length ?? Infinity)
  }, [organization, topics])

  return (
    <PageLayout.Container>
      <PageLayout.PageHeader>
        <PageLayout.HeaderTop>
          <PageLayout.HeaderTitleContainer>
            <PageLayout.TitleContainer>
              <PageLayout.Title>Topics</PageLayout.Title>
            </PageLayout.TitleContainer>
            <PageLayout.Description>
              Explore topics relevant to your brand
            </PageLayout.Description>
          </PageLayout.HeaderTitleContainer>
          <ActionsRow>
            {canAddMoreTopics && (
              <CreateTopicDialog
                trigger={(
                  <Button variant="secondary" size="lg">
                    <Plus className="w-4 h-4" /> New Topic
                  </Button>
                )}
              />
            )}
            {!canAddMoreTopics && (
              <Button.Link to={`/b/${brandId}/settings/billing`} variant="secondary" size="lg">
                Upgrade to add more topics
              </Button.Link>
            )}
            <CompactToggleBox>
              <CompactToggleBox.Button
                active={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
              >
                <ViewGrid className="w-4 h-4" />
              </CompactToggleBox.Button>
              <CompactToggleBox.Button
                active={viewMode === 'list'}
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4" />
              </CompactToggleBox.Button>
            </CompactToggleBox>
          </ActionsRow>
        </PageLayout.HeaderTop>
      </PageLayout.PageHeader>

      {topics && (
        <Masonry
          items={topics.map((topic) => (
            <Link 
              key={topic.topic} 
              to={`/b/${brandId}/topics/${encodeURIComponent(topic.topic)}`}
            >
              <TopicCard padding="lg">
                <Flex direction="vertical" gap={{ y: 'md' }}>
                  <Flex direction="horizontal" className="justify-between items-center">
                    <TopicTitle>
                      <Hashtag className="w-4 h-4" />
                      <TopicTitleTitle>
                        {topic.topic}
                      </TopicTitleTitle>
                      <ArrowIcon className="w-4 h-4" />
                    </TopicTitle>
                  </Flex>
                  <TopicCount>{topic.promptsCount} prompts</TopicCount>
                  <PromptsList>
                    {topic.prompts.slice(0, 5).map(prompt => (
                      <Prompt key={prompt} noLink prompt={prompt} />
                    ))}
                    {topic.prompts.length > 5 && (
                      <Pill color="gray" size="xs">+{topic.prompts.length - 5} more</Pill>
                    )}
                  </PromptsList>
                </Flex>
              </TopicCard>
            </Link>
          ))}
          columnCount={viewMode === 'grid' ? 3 : 1}
          gap={12}
          itemKey={(index) => topics[index].topic}
        />
      )}
    </PageLayout.Container>
  )
}