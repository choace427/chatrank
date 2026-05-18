import { Card, Table } from '@chatrank/ui-kit'
import { useTrpc } from '~/infra/trpc'
import { useClientOrganizationId } from '~/services/session/useSession'

export const UsersSection = () => {
  const trpc = useTrpc()
  const organizationId = useClientOrganizationId()
  const { data: users } = trpc.organizations.listClientOrganizationUsers.useQuery({ organizationId })

  return (
    <Card>
      <Table>
        <Table.Header>
          <Table.HeaderRow>
            <Table.HeaderCell>Name</Table.HeaderCell>
            <Table.HeaderCell>Email</Table.HeaderCell>
            <Table.HeaderCell>Role</Table.HeaderCell>
          </Table.HeaderRow>
        </Table.Header>
        <Table.Body>
          {users?.map(user => (
            <Table.Row key={user.id}>
              <Table.Cell>{user.name}{user.isAgencyAccessUser ? ' (Agency)' : ''}</Table.Cell>
              <Table.Cell>{user.email}</Table.Cell>
              <Table.Cell>{user.memberships?.some(m => m.kind === 'owner') ? 'Owner' : 'Member'}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Card>
  )
}
