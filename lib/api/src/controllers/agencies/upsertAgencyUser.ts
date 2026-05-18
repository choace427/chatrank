import type { AppServerContext } from '../../context/AppServiceContext'
import type { SelectUser } from '@chatrank/db'

export const upsertAgencyUser = async (
  ctx: AppServerContext,
  agencyId: string,
  clientOrganizationId: string,
): Promise<SelectUser> => {
  const agency = await ctx.services.db.organizations.getById(agencyId)
  const client = await ctx.services.db.organizations.getById(clientOrganizationId)
  if (!agency) {
    throw new Error(`Invalid agencyId ${agencyId}`)
  }

  if (!client) {
    throw new Error(`Invalid clientOrganizationId ${clientOrganizationId}`)
  }

  if (client.managedByAgencyId !== agencyId) {
    throw new Error(`Client ${clientOrganizationId} is not managed by agency ${agencyId}`)
  }

  if (!agency.isAgency) {
    throw new Error(`Organization ${agencyId} is not an agency`)
  }

  const user = await ctx.services.db.users.upsertAgencyUser(clientOrganizationId, {
    name: agency.name,
    email: '',
    avatarUrl: '',
  })

  return user
}