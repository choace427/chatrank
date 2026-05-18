import { Button, Card, Flex, Form } from '@chatrank/ui-kit'
import { useTrpc } from '~/infra/trpc'
import { useClientOrganizationId } from '~/services/session/useSession'
import { useState, useEffect } from 'react'

type Props = {
  onClientUpdate: () => void
}
export const BasicInfo = ({ onClientUpdate }: Props) => {
  const trpc = useTrpc()
  const clientOrganizationId = useClientOrganizationId()
  const { data: client, isLoading: isLoadingClient } = trpc.organizations.loadClientOrganization.useQuery({ clientOrganizationId })
  const updateMutation = trpc.organizations.updateClientOrganization.useMutation()

  const [name, setName] = useState(client?.name ?? '')
  useEffect(() => {
    setName(client?.name ?? '')
  }, [client?.name])

  const handleSubmit = async () => {
    await updateMutation.mutateAsync({
      name,
      organizationId: clientOrganizationId,
    })
    onClientUpdate()
  }

  return (
    <Card padding="lg">
      <Form onSubmit={handleSubmit}>
        <Flex direction="vertical" gap="lg">
          <div>
            <label className="block text-sm font-medium mb-1">Client Name</label>
            <input
              type="text"
              name="name"
              className="w-full px-3 py-2 border rounded-md"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <Flex className="justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={isLoadingClient}
            >
              Save Changes
            </Button>
          </Flex>
        </Flex>
      </Form>
    </Card>
  )
}
