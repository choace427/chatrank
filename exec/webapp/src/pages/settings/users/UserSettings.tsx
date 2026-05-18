import { Heading, Table, Icons, Flex } from '@chatrank/ui-kit'
import { AddUserDialog } from './AddUserDialog'
import { useBrandAndOrganization } from '@/services/session/useSession'
import { useTrpc } from '@/infra/trpc'

export const UserSettings = () => {
  const trpc = useTrpc()
  const { organization } = useBrandAndOrganization()
  const { data: users, refetch } = trpc.users.listUsers.useQuery({ organizationId: organization.id })

  return (
    <div>
      <Flex direction="horizontal" gap="md" className="justify-between items-center mb-4">
        <Heading>
          Users
        </Heading>
        <AddUserDialog organizationId={organization.id} refetch={refetch} />
      </Flex>
      {users && (
          <Table>
            <Table.Header>
              <Table.HeaderRow>
                <Table.HeaderCell>Name</Table.HeaderCell>
                <Table.HeaderCell>Email</Table.HeaderCell>
              </Table.HeaderRow>
            </Table.Header>
            <Table.Body>
              {users.map(user => (
                <Table.Row key={user.id}>
                  <Table.Cell>{user.name}</Table.Cell>
                  <Table.Cell>{user.email}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        )}
        {!users && (
          <Icons.LoadingSpinner className="mx-auto mt-6" />
        )}
    </div>
  )
}

