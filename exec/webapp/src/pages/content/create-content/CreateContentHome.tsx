import { PageLayout, Flex, Button, Card, Table } from '@chatrank/ui-kit'
import { Link } from 'react-router'
import { useBrandAndOrganization } from '~/services/session/useSession'


const posts = [{
  id: '1',
  title: 'Post 1',
  content: 'Content 1',
}]

export const CreateContentHome = () => {
  const { brandId } = useBrandAndOrganization()

  return (
    <PageLayout.Container>
      <PageLayout.PageHeader>
        <Flex direction='horizontal' gap="md" className="items-center justify-between">
          <PageLayout.Title>Create Content</PageLayout.Title>
          <Button
            type="submit"
          >
            New Post
          </Button>
        </Flex>
      </PageLayout.PageHeader>
      <PageLayout.Description>
        Create content for your brand.
      </PageLayout.Description>
      <div className="mt-6">
        <h3 className="text-lg font-semibold mb-2">Posts</h3>
        <Card>
          <Table>
            <Table.Header>
              <Table.HeaderRow>
                <Table.HeaderCell>Post Title</Table.HeaderCell>
                <Table.HeaderCell>Content</Table.HeaderCell>
              </Table.HeaderRow>
            </Table.Header>
            <Table.Body>
              {posts.map(post => (
                <Table.Row key={post.id}>
                  <Table.Cell>
                    <Link to={`/b/${brandId}/posts/${post.id}`}>
                      {post.title}
                    </Link>
                  </Table.Cell>
                  <Table.Cell>
                    <div className='text-sm text-gray-500'>
                      {post.content}
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </Card>
      </div>
    </PageLayout.Container>
  )
}
