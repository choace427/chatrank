import { styled } from '@chatrank/styled'
import { Heading, Input, Button, Flex } from '@chatrank/ui-kit'
import { Xmark, Plus } from 'iconoir-react'
import type { Topic } from './interface'
import { useState, useMemo } from 'react'

const Container = styled.form('pt-12 mb-24 space-y-2')
const FormBody = styled.div('space-y-6')
const FormSection = styled.div('space-y-2')

type Props = {
  topic: Topic
  onTopicSave: (topic: Topic) => void
  onTopicCancel: () => void
}

export const TopicEditor = (props: Props) => {
  const { topic, onTopicSave, onTopicCancel } = props
  const [wipTopic, setWipTopic] = useState({
    ...topic,
    prompts: [...topic.prompts],
  })

  const isValid = useMemo(() => {
    return wipTopic.topic.trim() !== '' && wipTopic.prompts.some((p) => p.prompt.trim() !== '')
  }, [wipTopic])

  return (
    <Container
      onSubmit={(e) => {
        e.preventDefault()
        onTopicSave({
          ...wipTopic,
          prompts: wipTopic.prompts.filter((p) => p.prompt.trim() !== ''),
        })
      }}
    >
      <Button
        size="xs"
        variant="tertiary"
        onClick={onTopicCancel}
      >
        <Button.NavArrowLeft />
        Back
      </Button>

      <FormBody>
        <FormSection>
          <Heading.Label size="xs" className='mb-2 block mt-6'>Topic Name</Heading.Label>
          <Input
            value={wipTopic.topic}
            onChange={(e) => setWipTopic({ ...wipTopic, topic: e.target.value })}
          />
        </FormSection>
        <FormSection>
          <Flex direction='horizontal' gap='xs' className='justify-between items-center mt-6'>
            <Heading.Label size="xs">
              Prompts
            </Heading.Label>
            <Button
              size="xs"
              variant="tertiary"
              onClick={() => {
                setWipTopic({
                  ...wipTopic,
                  prompts: [{ prompt: '', justification: '' }, ...wipTopic.prompts],
                })
              }}
            >
              <Plus />
              Add Prompt
            </Button>
          </Flex>
          {wipTopic.prompts.map((prompt, index) => (
            <Flex
              key={index}
              direction="horizontal"
              gap="md"
              fillContainer
            >
              <Input
                value={prompt.prompt}
                containerClassName="grow"
                placeholder="Add a custom prompt"
                onChange={(e) => {
                  const newPrompts = [...wipTopic.prompts]
                  newPrompts[index].prompt = e.target.value
                  setWipTopic({ ...wipTopic, prompts: newPrompts })
                }}
              />
              <Button
                size="xs"
                variant="tertiary"
                onClick={() => {
                  const newPrompts = [...wipTopic.prompts]
                  newPrompts.splice(index, 1)
                  setWipTopic({ ...wipTopic, prompts: newPrompts })
                }}
              >
                <Xmark />
              </Button>
            </Flex>
          ))}
        </FormSection>
        <Flex direction="horizontal" gap="md" fillContainer className="justify-end">
          <Button
            variant="tertiary"
            onClick={onTopicCancel}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!isValid}
          >
            Save
          </Button>
        </Flex>
      </FormBody>
    </Container>
  )
}
