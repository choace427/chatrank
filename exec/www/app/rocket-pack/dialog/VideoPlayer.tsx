import { useState } from 'react'

import { styled } from '@chatrank/styled'
import { Dialog } from './Dialog'

const Container = styled.div('w-full gap-24 h-full overflow-y-auto')


type VideoPlayerProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  src: string
  trigger?: React.ReactNode
}
export const VideoPlayer = ({ open: userOpen, onOpenChange: userOnOpenChange, src, trigger }: VideoPlayerProps) => {
  const [internalOpen, setInternalOpen] = useState(false)
  const open = userOpen === undefined ? internalOpen : userOpen
  const setOpen = userOnOpenChange === undefined ? setInternalOpen : userOnOpenChange

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        setOpen(open)
      }}
    >
      {trigger && (
        <Dialog.Trigger asChild>
          {trigger}
        </Dialog.Trigger>
      )}
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content className="max-w-6xl overflow-hidden">
          <Dialog.Title className="sr-only">Getting Started</Dialog.Title>
          <Dialog.Description className="sr-only">Set up your new brand. Follow the steps to ensure ChatRank understand your brand.</Dialog.Description>
          <Container className="bg-gray-900">
            <iframe src={src} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen className="w-full h-full" />
          </Container>
          <Dialog.Close />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  )
}
