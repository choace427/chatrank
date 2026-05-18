import { forwardRef } from "react"
import clsx from "clsx"
import { gapXSize, gapYSize, type Size } from '../atoms/size'

type Props = {
  children: React.ReactNode
  className?: string
  as?: React.ElementType
  direction?: 'vertical' | 'horizontal'
  wrap?: boolean
  gap?: Size | { x?: Size; y?: Size }
  grow?: boolean
  shrink?: boolean
  fillContainer?: boolean
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'className'>

const FlexContainer = forwardRef<HTMLDivElement, Props>((props, ref) => {
  const { children, className, fillContainer, direction, wrap, grow, shrink, gap, as: asProp, ...rest } = props
  const AsComponent = asProp || 'div'
  const gapX = (typeof gap === 'string' ? gap : gap?.x) || 'none'
  const gapY = (typeof gap === 'string' ? gap : gap?.y) || 'none'
  return (
    <AsComponent ref={ref} className={clsx(
      {
        'flex': true,
        'grow': grow,
        'shrink': shrink,
        'flex-row': direction === 'horizontal',
        'flex-col': direction === 'vertical',
        'flex-wrap': wrap,
        'w-full': fillContainer,
      },
      gapXSize(gapX),
      gapYSize(gapY),
      className
      )} {...rest}>
      {children}
    </AsComponent>
  )
})

type FlexItemProps = {
  as?: React.ElementType
  children: React.ReactNode
  className?: string
  grow?: boolean
  shrink?: boolean
  static?: boolean
}

const FlexItem = forwardRef<HTMLDivElement, FlexItemProps>((props, ref) => {
  const { children, className, ...rest } = props
  const AsComponent = props.as || 'div'
  return (
    <AsComponent ref={ref} className={clsx(
      {
        'grow': props.grow,
        'shrink': props.shrink,
        'grow-0 shrink-0': props.static,
      },
      className
      )} {...rest}>
      {children}
    </AsComponent>
  )
})

export const Flex = Object.assign(FlexContainer, {
  Item: FlexItem,
})
