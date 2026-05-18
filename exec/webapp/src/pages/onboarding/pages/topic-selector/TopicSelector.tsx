import { styled } from '@chatrank/styled'
import { Button, Heading, Text } from '@chatrank/ui-kit'
import { useState } from 'react'
import { Check } from 'iconoir-react'
import { SubmitButtonWrapper } from '@/pages/onboarding/common/NextButton'
import { Loader } from '../../common/Loader'
import { TopicCard } from './TopicCard'
import { TopicEditor } from './TopicEditor'
import type { Topic } from './interface'
import { SelectablePlan } from '@chatrank/pricing'
import { PlanHoverCard } from '../plans/PlansMini'
import { useMixpanel } from '@/infra/tracking-analytics'
import { useOnboardingState, useSelectedTopicsSet, useRecommendedPlan, LoadTopics} from '../../state/useOnboardingState'

const Container = styled.div('pt-12 mb-24')
const TopicGrid = styled.div('grid grid-cols-1 gap-2 pb-2')
const UpgradeNoticeWrapper = styled.div('w-full flex flex-row items-center justify-center gap-2')
const UpgradeNoticeUpsellOptions = styled.div('flex flex-row items-center justify-center gap-2 w-full')
const UpgradeNoticeUpsellOption = styled.div<{ selected: boolean }>((props) => ({
  'flex flex-row items-center gap-1 border rounded-full px-2 py-1': true,
  'bg-green-600 text-white border-green-50': props.selected,
  'bg-gray-50 text-gray-400 border-gray-50 cursor-not-allowed': !props.selected,
}), ['selected'])
const UpgradeNoticeUpsellOptionPriceTitle = styled.div('text-xs')

export const TopicSelector = () => {
  const onboardingState = useOnboardingState()
  const mixpanel = useMixpanel()
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null)
  const selectedTopicsSet = useSelectedTopicsSet()

  const recommendedPlan = useRecommendedPlan()

  if (onboardingState.availableTopics.length === 0) {
    return (
      <>
        <Loader message="Generating topics..." />
        <LoadTopics />
      </>
    )
  }

  if (editingTopic) {
    return (
      <TopicEditor
        topic={editingTopic}
        onTopicSave={(topic) => {
          setEditingTopic(null)
          onboardingState.updateTopic(editingTopic, topic)
        }}
        onTopicCancel={() => {
          setEditingTopic(null)
        }}
      />
    )
  }
  
  return (
    <Container>
      <Heading.Bar className='mb-6'>
        <Heading.TitleSection>
          <Heading size="md">Topics</Heading>
          <Text size="xs" className="opacity-60">Select topics to track for your brand</Text>
        </Heading.TitleSection>
        <Heading.Actions>
          <Button
            size="xs"
            variant="tertiary"
            onClick={() => {
              onboardingState.selectAllTopics()
            }}
          >
            Select All
          </Button>
          <Button
            size="xs"
            variant="tertiary"
            onClick={() => {
              onboardingState.deselectAllTopics()
            }}
          >
            Deselect All
          </Button>
        </Heading.Actions>
      </Heading.Bar>
      <TopicGrid>
        {onboardingState.availableTopics.map((topic) => (
          <TopicCard
            key={topic.topic}
            topic={topic}
            selected={selectedTopicsSet.has(topic.topic)}            
            onTopicSelect={(topic) => {
              mixpanel.track('TopicToggleSelection', {
                topicId: topic,
                selected: !selectedTopicsSet.has(topic)
              })
              onboardingState.toggleTopicSelection(topic)
            }}
            onTopicEdit={(topic) => {
              setEditingTopic(topic)
            }}
          />
        ))}
      </TopicGrid>
      <SubmitButtonWrapper>
        <UpgradeNoticeWrapper>
          <UpgradeNoticeUpsellOptions>
            <Text size="xs" className="opacity-60">Recommended Plan:</Text>
            {(['core', 'plus', 'pro'] as SelectablePlan[]).map((iterPlan) => (
              <PlanHoverCard
                plan={iterPlan}
                key={iterPlan}
              >
                <UpgradeNoticeUpsellOption selected={recommendedPlan === iterPlan}>
                  {recommendedPlan === iterPlan ? <Check className="size-4" /> : null}
                  <UpgradeNoticeUpsellOptionPriceTitle>{iterPlan}</UpgradeNoticeUpsellOptionPriceTitle>
                </UpgradeNoticeUpsellOption>
              </PlanHoverCard>
            ))}
          </UpgradeNoticeUpsellOptions>
        </UpgradeNoticeWrapper>
        <Button
          type="submit"
          size='lg'
          className="w-full justify-center"
          disabled={onboardingState.selectedTopics.length === 0}
          onClick={() => {
            onboardingState.goToNextStep()
          }}
        >
          Save Topics
        </Button>
      </SubmitButtonWrapper>
    </Container>
  )
}
  