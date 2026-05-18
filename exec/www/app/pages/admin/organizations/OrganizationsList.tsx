import { Link, Form } from '@remix-run/react'
import { useState } from 'react'
import { styled } from '@chatrank/styled'
import { Button } from '@chatrank/ui-kit'
import { RefreshDouble } from 'iconoir-react'
import type { SelectOrganization } from '@chatrank/db'

const Container = styled.div('space-y-6')
const Header = styled.div('flex items-center justify-between')
const Title = styled.h1('text-lg font-medium text-gray-900')
const SearchInput = styled.input('px-3 py-1 text-sm border border-gray-200 rounded-lg w-64')
const Table = styled.table('w-full text-sm')
const Th = styled.th('text-left text-xs font-medium text-gray-500 p-2 border-b border-gray-200')
const Td = styled.td('p-2 border-b border-gray-100 font-medium')
const StatusBadge = styled.span<{ status: string }>((props) => {
  const colors = {
    inactive: 'bg-gray-100 text-gray-700',
    core: 'bg-blue-100 text-blue-700',
    plus: 'bg-green-100 text-green-700',
    pro: 'bg-purple-100 text-purple-700'
  }
  return `inline-flex items-center gap-2 px-2 py-0.5 rounded text-xs font-medium ${colors[props.status as keyof typeof colors]}`
})

interface Props {
  organizations: SelectOrganization[]
  ownerEmails: Record<string, string[]>
}

export function OrganizationsList({ organizations, ownerEmails }: Props) {
  const [search, setSearch] = useState('')
  
  const filteredOrgs = organizations.filter(org => {
    const searchLower = search.toLowerCase()
    const ownerEmailsStr = (ownerEmails[org.id] || []).join(' ').toLowerCase()
    return (
      org.name.toLowerCase().includes(searchLower) ||
      ownerEmailsStr.includes(searchLower)
    )
  })

  return (
    <Container>
      <Header>
        <Title>Organizations</Title>
        <SearchInput
          type="text"
          placeholder="Search name, domain, or owner email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Header>
      <Form method="post" action="/admin/organizations">
        <Button type="submit">Create Organization</Button>
      </Form>
      <Table>
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Created</Th>
            <Th>Status</Th>
            <Th>Stripe</Th>
            <Th>Owners</Th>
            <Th></Th>
          </tr>
        </thead>
        <tbody>
          {filteredOrgs.map((org) => (
            <tr key={org.id}>
              <Td>
                <Link 
                  to={org.id} 
                  className="text-gray-900 hover:text-gray-600"
                >
                  {org.name}
                </Link>
              </Td>
              <Td className="text-gray-500 text-xs">
                {new Date(org.created).toLocaleDateString()}
              </Td>
              <Td>
                <StatusBadge status={org.plan ?? 'none'}>
                  {(org.plan ?? 'none').charAt(0).toUpperCase() + (org.plan ?? 'none').slice(1)}
                  {org.autoSyncBillingStatus && org.stripeCustomerId && <RefreshDouble className="size-3" strokeWidth={3} />}
                </StatusBadge>
              </Td>
              <Td>
                {org.stripeCustomerId ? (
                  <a 
                    href={`https://dashboard.stripe.com/customers/${org.stripeCustomerId}`}
                    target="_blank"
                    className="text-xs font-medium text-gray-500 hover:text-gray-900"
                  >
                    Stripe Customer
                  </a>
                ) : (
                  <span className="text-xs text-gray-300">Not connected</span>
                )}
              </Td>
              <Td className="text-gray-600 text-xs">
                {ownerEmails[org.id]?.map((email, i) => (
                  <span key={email}>
                    {i > 0 && ', '}
                    {email}
                  </span>
                ))}
              </Td>
              <Td className="text-right">
                <Link 
                  to={org.id}
                  className="text-xs font-medium text-gray-500 hover:text-gray-900"
                >
                  Edit
                </Link>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  )
}
