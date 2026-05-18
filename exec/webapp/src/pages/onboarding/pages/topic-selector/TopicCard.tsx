import { styled } from '@chatrank/styled'
import { Heading, Card, Text, Button } from '@chatrank/ui-kit'
import { CheckSquareSolid, Square, Hashtag } from 'iconoir-react'
import { Prompt } from '@/components/entities/Prompt'
import type { Topic } from './interface'

const TopicCardContainer = styled(Card)<{ selected: boolean }>((props) => ({
  'border-2 flex flex-col cursor-pointer': true,
  'border-orange-500': props.selected,
  'border-gray-50': !props.selected,
}))
const CheckboxFilled = styled(CheckSquareSolid)('size-5 text-orange-500 mt-1')
const CheckboxOutline = styled(Square)('size-5 mt-1 text-gray-800')
const Checkbox = (props: { checked: boolean }) => (
  props.checked ? <CheckboxFilled className="shrink-0 size-2" /> : <CheckboxOutline className="shrink-0 size-2" />
)

const PromptSelectorList = styled.div('shrink grow p-4 space-y-1')
const TopicTitle = styled(Heading)('flex items-center gap-2 w-full')
const TopicTitleSection = styled.div('grow')
const TopicHashtag = styled(Hashtag)('size-4 shrink-0 -mr-1')
const ClickableHeader = styled.div('flex flex-row items-center gap-3')

type Props = {
  topic: Topic
  selected: boolean
  onTopicSelect: (topic: string) => void
  onTopicEdit: (topic: Topic) => void
}

export const TopicCard = (props: Props) => {
  const { topic, selected, onTopicSelect, onTopicEdit } = props

  return (
    <label>
      <TopicCardContainer key={topic.topic} selected={selected} padding="lg">
        <ClickableHeader>
          <input type="checkbox" className="hidden" checked={selected} onChange={() => onTopicSelect(topic.topic)} />
          <Checkbox checked={selected} />
          <TopicTitleSection>
            <TopicTitle>
              <TopicHashtag />
              {topic.topic}
            </TopicTitle>
            <Text size="xs" className="opacity-60">{topic.justification}</Text>
          </TopicTitleSection>
          <Button
            size="xs"
            variant="tertiary"
            onClick={(e) => {
              e.stopPropagation()
              e.preventDefault()
              onTopicEdit(topic)
            }}
          >
            Edit
            <Button.NavArrowRight />
          </Button>
        </ClickableHeader>
        <PromptSelectorList>
          {topic.prompts.map((prompt) => (<Prompt key={prompt.prompt} prompt={prompt.prompt} noLink size="xs" />))}
        </PromptSelectorList>
      </TopicCardContainer>
    </label>
  )
}
