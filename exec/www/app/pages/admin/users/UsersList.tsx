import { Link } from '@remix-run/react'
import { useState } from 'react'
import { styled } from '@chatrank/styled'
import type { SelectUser } from '@chatrank/db'

const Container = styled.div('space-y-6')
const Header = styled.div('flex items-center justify-between')
const Title = styled.h1('text-lg font-medium text-gray-900')
const SearchInput = styled.input('px-3 py-1 text-sm border border-gray-200 rounded-lg w-64')
const Table = styled.table('w-full text-sm')
const Th = styled.th('text-left text-xs font-medium text-gray-500 p-2 border-b border-gray-200')
const Td = styled.td('p-2 border-b border-gray-100 font-medium')

interface Props {
  users: SelectUser[]
}

export function UsersList({ users }: Props) {
  const [search, setSearch] = useState('')

  const filteredUsers = users.filter(user => {
    const searchLower = search.toLowerCase()
    return (
      user.name.toLowerCase().includes(searchLower) ||
      (user.email || '').toLowerCase().includes(searchLower)
    )
  })

  return (
    <Container>
      <Header>
        <Title>Users</Title>
        <SearchInput
          type="text"
          placeholder="Search name, email, or role"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Header>
      <Table>
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Created</Th>
            <Th>Email</Th>
            <Th>Role</Th>
            <Th></Th>
          </tr>
        </thead>
        <tbody>
          {filteredUsers.map((user) => (
            <tr key={user.id}>
              <Td>
                <Link 
                  to={user.id} 
                  className="text-gray-900 hover:text-gray-600"
                >
                  {user.name}
                </Link>
              </Td>
              <Td className="text-gray-500 text-xs">
                {new Date(user.created).toLocaleDateString()}
              </Td>
              <Td className="text-gray-600 text-xs">
                {user.email}
              </Td>
              <Td>
                {user.role}
              </Td>
              <Td className="text-right space-x-2">
                <Link 
                  to={`${user.id}/impersonate`}
                  className="text-xs font-medium text-gray-500 hover:text-gray-900"
                >
                  Impersonate
                </Link>
                <Link 
                  to={user.id}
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
