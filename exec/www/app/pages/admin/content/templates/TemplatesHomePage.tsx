import { Table, Heading, Card, Flex, Button } from '@chatrank/ui-kit'
import { admin } from '~/trpc-client'
import { useCallback } from 'react'

export const TemplatesHomePage = () => {
  const { data } = admin.trpc.listTemplates.useQuery()
  const { mutateAsync: createTemplate } = admin.trpc.createTemplate.useMutation()
  const onCreateTemplate = useCallback(async () => {
    const template = await createTemplate({ name: '', description: '', content: '', contentFormats: [] })
    if (template) {
      window.location.href = `/admin/content/templates/${template.id}`
    }
  }, [createTemplate])
  return (
    <div className="space-y-4">
      <Flex direction="horizontal" gap="lg" className="items-center justify-between">
        <Heading>Templates</Heading>
        <Button variant="secondary" size="sm" onClick={onCreateTemplate}>New Template</Button>
      </Flex>
      <Card>
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Brand</Table.HeaderCell>
              <Table.HeaderCell>Content Formats</Table.HeaderCell>
              <Table.HeaderCell></Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {data?.map(template => (
              <Table.Row key={template.id}>
                <Table.Cell>{template.name}</Table.Cell>
                <Table.Cell>{template.contentFormats.join(', ')}</Table.Cell>
                <Table.Cell>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      window.location.href = `/admin/content/templates/${template.id}`
                    }}
                  >
                    Edit
                  </Button>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Card>
    </div>
  )
}