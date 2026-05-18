import { Tooltip as RadixTooltip } from 'radix-ui'
import { styled } from '@chatrank/styled'

const Content = styled(RadixTooltip.Content)('z-50 max-w-xs rounded-md py-2 px-3 bg-gray-900 text-white text-sm shadow-sm text-center')

const Arrow = styled(RadixTooltip.Arrow)('fill-gray-900')

type TooltipProps = {
  children: React.ReactNode
  content: React.ReactNode
  delayDuration?: number
}

export function Tooltip({ children, content, delayDuration = 200 }: TooltipProps) {
  return (
    <RadixTooltip.Provider>
      <RadixTooltip.Root delayDuration={delayDuration}>
        <RadixTooltip.Trigger asChild>
          {children}
        </RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <Content side="top" sideOffset={5}>
            {content}
            <Arrow />
          </Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  )
}

