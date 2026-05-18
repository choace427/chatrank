
import { styled } from '@chatrank/styled'

type Size = 'sm' | 'md'

const ToggleContainer = styled.div('grow-0 shrink-0 flex items-center gap-1 bg-base-100 p-1 rounded-lg bg-white border border-gray-200')
const ToggleButton = styled.button<{ active: boolean, size?: Size }>((props) => ({
  'flex items-center justify-center rounded-lg transition-all duration-200': true,
  'bg-gray-200 text-gray-800': props.active,
  'py-2 px-2 gap-2': props.size === 'md' || !props.size,
  'py-1 px-2 gap-1': props.size === 'sm',
  'bg-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100': !props.active,
}), ['active', 'size'])

export const CompactToggleBox = Object.assign(ToggleContainer, { Button: ToggleButton })
