import { useLoaderData } from '@remix-run/react'
import type { LoaderFunctionArgs } from '@remix-run/cloudflare'
import { loadServerContext } from '@chatrank/api'
import { UsersList } from '~/pages/admin/users/UsersList'

export const loader = async ({ context, request }: LoaderFunctionArgs) => {
  const ctx = await loadServerContext(context, request)
  const users = await ctx.services.readDb.users.list()
  return { users }
}

export default function Index() {
  const { users } = useLoaderData<typeof loader>()
  return <UsersList users={users} />
}
