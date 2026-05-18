import { Button, Card, Flex, Heading } from '@chatrank/ui-kit'

type Props = {
  onCreateClient: () => void
}

export const NoClientsEmptyState = ({ onCreateClient }: Props) => {
  return (
    <Card padding="xl">
      <Flex direction="vertical" gap="lg" className="items-center text-center">
        <Heading level={3}>No clients yet</Heading>
        <p className="text-gray-600">Get started by adding your first client</p>
        <Button onClick={onCreateClient}>Add Client</Button>
      </Flex>
    </Card>
  )
}
