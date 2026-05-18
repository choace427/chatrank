import { Dialog as RadixDialog } from 'radix-ui'
import { Xmark } from 'iconoir-react'
import { styled } from '@chatrank/styled'
import { forwardRef, ButtonHTMLAttributes } from 'react'

const Overlay = styled(RadixDialog.Overlay)('fixed inset-0 bg-black/60 backdrop-blur z-50')
const Content = styled(RadixDialog.Content)('fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-xl w-full max-w-2xl z-50 flex flex-col h-[85vh]')
const Body = styled.div('p-6 flex flex-col gap-4 h-full w-full overflow-y-hidden')
const SplitBodyContainer = styled.div('flex flex-row h-full w-full overflow-y-hidden')
const SplitBodyContainerChild = styled.div<{ grow?: boolean }>(({ grow }) => ({
  'flex flex-col': true,
  'w-full': grow,
  flex: grow ? 1 : 0,
}), ['grow'])
const Title = styled(RadixDialog.Title)('text-lg font-semibold leading-6 text-gray-900')
const Footer = styled.div('flex flex-row items-center justify-end gap-2 px-6 pb-6')
const Description = styled(RadixDialog.Description)('text-sm text-gray-500')
const CloseButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>((props, ref) => (
  <RadixDialog.Close asChild>
    <button
      ref={ref}
      {...props}  
      className="absolute top-4 right-4 p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
      aria-label="Close"
    >
      <Xmark className="w-4 h-4" />
    </button>
  </RadixDialog.Close>
))

export const Dialog = Object.assign(RadixDialog.Root, {
  Trigger: RadixDialog.Trigger,
  Portal: RadixDialog.Portal,
  Overlay,
  Content,
  Body,
  SplitBodyContainer,
  SplitBodyContainerChild,
  Title,
  Description,
  Footer,
  Close: CloseButton,
})
