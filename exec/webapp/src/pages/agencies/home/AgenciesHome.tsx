import { Button, Heading, Grid } from '@chatrank/ui-kit'

import { useTrpc } from '@/infra/trpc'
import { ClientCard } from './components/ClientCard'
import { NoClientsEmptyState } from './components/NoClientsEmptyState'
import { useAgencyOrganization } from '~/services/session/useSession'
import { useCallback } from 'react'
import { useNavigate } from 'react-router'

export const AgenciesHome = () => {
  const trpc = useTrpc()
  const organization = useAgencyOrganization()
  const { data: clients, isLoading: isLoadingClients, refetch: refetchClients } = trpc.organizations.listClientOrganizations.useQuery({ agencyOrganizationId: organization.id })
  const createClientMutation = trpc.organizations.createClientOrganization.useMutation()
  const navigate = useNavigate()

  const createClient = useCallback(async () => {
    const client = await createClientMutation.mutateAsync({ name: 'New Client', agencyOrganizationId: organization.id })
    refetchClients()
    if (!client) {
      return
    }
    navigate(`/a/${organization.id}/clients/${client.id}`)
  }, [createClientMutation, organization.id, refetchClients, navigate])

  return (
    <div className='space-y-2'>
      <Heading.Bar>
        <Heading.TitleSection>
          <Heading level={2}>Clients</Heading>
        </Heading.TitleSection>
        <Heading.Actions>
          <Button variant="secondary" onClick={createClient}>Add Client</Button>
        </Heading.Actions>
      </Heading.Bar>
      <Grid columns={2} gap="md" fillContainer>
        {clients?.map((client) => (
          <ClientCard key={client.id} client={client} />
        ))}
      </Grid>
      {!isLoadingClients && clients?.length === 0 ? <NoClientsEmptyState onCreateClient={createClient} /> : null}
    </div>
  )
}
