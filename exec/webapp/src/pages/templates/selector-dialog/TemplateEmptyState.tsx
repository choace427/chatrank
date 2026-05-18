import { styled } from '@chatrank/styled'
import { Dialog, Button, Heading, Text } from '@chatrank/ui-kit'

const BodyContainer = styled.div('space-y-3 shrink-1 grow-1 overflow-y-scroll relative')

const EmptyContainer = styled.div('h-full min-h-82 flex flex-col items-center justify-center')
export type TemplateEmptyStateProps = {
  onClose: () => void
}

export const TemplateEmptyState = (props: TemplateEmptyStateProps) => {
  const { onClose } = props 

  return (
    <>
      <Dialog.Body>
        <Dialog.Title>
          No Templates Selected
        </Dialog.Title>
        <BodyContainer>
          <EmptyContainer>
            <Heading level={2}>No templates selected</Heading>
            <Text className="text-gray-500">Start by adding a template</Text>
          </EmptyContainer>
        </BodyContainer>
      </Dialog.Body>
      <Dialog.Close onClick={onClose} />
      <Dialog.Footer>
        <Button
          size="sm"
          variant="tertiary"
          onClick={async () => {
            onClose()
          }}
        >
          Close
        </Button>
      </Dialog.Footer>
    </>
  )
}
