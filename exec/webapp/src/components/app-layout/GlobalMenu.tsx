import { create } from 'zustand'
import { styled } from '@chatrank/styled'
import { Button, util } from '@chatrank/ui-kit'
import { Portal } from 'radix-ui'
import { Menu } from 'iconoir-react';

const useSidebarStore = create<{ open: boolean, setOpen: (handler: (wasOpen: boolean) => boolean) => void }>((set) => ({
  open: false,
  setOpen: (handler: (wasOpen: boolean) => boolean) => set((state) => ({
    open: handler(state.open),
  })),
}))

const Sidebar = styled.div('w-64 border-r border-transparent flex flex-col bg-base-100 max-md:hidden overflow-y-auto')
const SidebarMobile = styled.div<{ open: boolean }>(({ open }) => ({
  'h-dvh overflow-y-auto w-64 border-r border-transparent flex flex-col bg-base-100 md:hidden': true,
  'fixed transition-transform top-0 left-0': true,
  '-translate-x-64': !open,
  'translate-x-0': open,
}), ['open'])
const Overlay = styled.div<{ open: boolean, isTransitioning: boolean }>(({ open, isTransitioning }) => ({
  'inset-0 bg-black/50 h-dvh w-dvw transition-opacity': true,
  'fixed visible': open || isTransitioning,
  'hidden opacity-0': !(open || isTransitioning),
  'opacity-0': !open,
  'opacity-100 pointer-events-auto': open,
}), ['open', 'isTransitioning'])

interface Props {
  children: React.ReactNode
}


export function GlobalMenu({ children }: Props) {
  const { open, setOpen } = useSidebarStore()
  const transition = util.useTransitionValue(open, 300)
  return (
    <>
      <Sidebar>
        {children}
      </Sidebar>
      <Portal.Root>
      <Overlay
        open={transition.target}
        isTransitioning={transition.isTransitioning}
        onClick={() => setOpen(() => false)}
      />
      <SidebarMobile open={transition.target}>
        {children}
      </SidebarMobile>
      </Portal.Root>
    </>
  )
}

export const Trigger = () => {
  const { setOpen } = useSidebarStore()
  return (
    <Button onClick={() => setOpen(() => true)} variant="tertiary" className="md:hidden">
      <Menu className="w-4 h-4" />
    </Button>
  )
}
