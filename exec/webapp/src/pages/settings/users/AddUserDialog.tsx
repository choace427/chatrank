import { useMemo, useState } from "react"
import { Button, Dialog, Input, Text } from "@chatrank/ui-kit";
import { Plus } from "iconoir-react";
import { useTrpc } from "~/infra/trpc";

export const AddUserDialog = ({ organizationId, refetch }: { organizationId: string, refetch: () => Promise<any> }) => {
  const trpc = useTrpc()
  const [email, setEmail] = useState('')
  const [open, setOpen] = useState(false)
  const { mutateAsync: inviteUser } = trpc.users.inviteUser.useMutation()
  const isValid = useMemo(() => email.trim() !== '' && email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/), [email])
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button
          size="sm"
        >
          <Plus className="w-4 h-4" /> Invite User
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content>
          <Dialog.Body>
            <Dialog.Title>Add User</Dialog.Title>
            <Dialog.Description>
              Add a new user to your organization
            </Dialog.Description>
            <Text>Email</Text>
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Dialog.Body>
          <Dialog.Close />
          <Dialog.Footer>
            <Button
              size="sm"
              onClick={async () => {
                await inviteUser({ organizationId, email })
                await refetch()
                setOpen(false)
              }}
              disabled={!isValid}
            >
              Invite
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  )
}