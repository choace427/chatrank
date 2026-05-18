import { useLoaderData } from '@remix-run/react'
import type { LoaderFunctionArgs } from '@remix-run/cloudflare'
import { loadServerContext } from '@chatrank/api'
import { OrganizationsList } from '~/pages/admin/organizations/OrganizationsList'

export const loader = async ({ context, request }: LoaderFunctionArgs) => {
  const ctx = await loadServerContext(context, request)
  const organizations = await ctx.services.readDb.organizations.list()

  // Get all unique owner IDs
  const ownerIds = [...new Set(organizations.flatMap(org => org.owners))]
  
  // Fetch all owners in one query
  const owners = await ctx.services.readDb.users.loadManyById(ownerIds)
  const ownerMap = new Map(owners.map(owner => [owner.id, owner.email]))

  // Create map of org ID to owner emails
  const ownerEmails: Record<string, string[]> = {}
  for (const org of organizations) {
    ownerEmails[org.id] = org.owners
      .map(id => ownerMap.get(id))
      .filter((email): email is string => email != null)
  }

  return { organizations, ownerEmails }
}

export default function Index() {
  const { organizations, ownerEmails } = useLoaderData<typeof loader>()
  return <OrganizationsList organizations={organizations} ownerEmails={ownerEmails} />
}
