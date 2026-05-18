import { Form, useNavigation } from '@remix-run/react'
import { Button } from '@chatrank/ui-kit'
import { styled } from '@chatrank/styled'
import { SaveIcon } from 'lucide-react'
import type { SelectUser, SelectOrganization } from '@chatrank/db'
import { useMemo, useState } from 'react'

const Container = styled.div('max-w-4xl mx-auto py-12 px-6')
const Header = styled.div('flex justify-between items-center mb-8')
const Title = styled.h1('text-3xl font-bold')
const FormGrid = styled.div('grid grid-cols-1 gap-6 mb-4')
const FormGroup = styled.div('space-y-2')
const Label = styled.label('block text-sm font-medium text-gray-700')
const Input = styled.input('w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500')
const Select = styled.select('w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500')

const ExistingMembershipRow = styled.div('flex items-center gap-3')
const ExistingMembershipDelete = styled.button('text-red-500')

const MembershipSelectGroup = styled.div('flex flex-row gap-2')

interface Props {
  user: SelectUser
  organizations: SelectOrganization[]
}

export function UserEditor({ user, organizations }: Props) {
  const navigation = useNavigation()
  const isSubmitting = navigation.state === 'submitting'
  const [memberships, setMemberships] = useState<
    { id: string; kind: string }[]
  >(user.memberships ?? [])

  const sortedOrgs = useMemo(() => {
    return organizations.sort((a, b) => (a.isPlanPaymentActive ? 1 : 0) - (b.isPlanPaymentActive ? 1 : 0))
  }, [organizations])

  const orgLookup = useMemo(() => {
    const map = new Map<string, SelectOrganization>()
    organizations.forEach(o => map.set(o.id, o))
    return map
  }, [organizations])

  const membershipsForForm = useMemo(() => {
    return memberships.filter(m => m.id !== null)
  }, [memberships])

  return (
    <Container>
      <Header>
        <Title>Edit User</Title>        
      </Header>

      <Form method="post">
        <input type="hidden" name="id" value={user.id} />
        
        <FormGrid>
          <FormGroup>
            <Label htmlFor="name">Name</Label>
            <Input
              type="text"
              id="name"
              name="name"
              defaultValue={user.name}
              required
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="avatarUrl">Avatar URL</Label>
            <Input
              type="url"
              id="avatarUrl"
              name="avatarUrl"
              defaultValue={user.avatarUrl ?? ''}
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="role">Role</Label>
            <Select
              id="role"
              name="role"
              defaultValue={user.role}
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </Select>
          </FormGroup>
          <FormGroup>
            <Label htmlFor="memberships">Memberships</Label>
            <input className="hidden" type="hidden" name="memberships" value={JSON.stringify(membershipsForForm)} />
            {memberships.map((membership, index) => (
              <ExistingMembershipRow key={membership.id}>
                <span>{orgLookup.get(membership.id)?.name ?? membership.id}</span>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => {
                    setMemberships(prev => prev.filter(m => m.id !== membership.id))
                  }}
                >
                  Delete
                </Button>
              </ExistingMembershipRow>
            ))}
            <MembershipSelectGroup>
              <Select
                value={'-'}
                onChange={(e) => setMemberships(prev => ([
                  ...(prev ?? []),
                  { id: e.target.value, kind: 'member' }
                ]))}
              >
                <option value={'-'} disabled>-- Select Org --</option>
                {sortedOrgs.map(organization => (
                  <option key={organization.id} value={organization.id}>{organization.name} ({organization.isPlanPaymentActive ? 'Active' : 'Inactive'})</option>
                ))}
              </Select>
            </MembershipSelectGroup>
          </FormGroup>
        </FormGrid>

        <Button type="submit" size="lg" disabled={isSubmitting}>
          <SaveIcon className="w-4 h-4" />
          Save Changes
        </Button>
      </Form>
    </Container>
  )
}
