import { forwardRef } from 'react'
import { type Size, textSize, paddingXSize, paddingYSize, increase } from '../atoms/size'
import clsx from 'clsx'
import { type FontWeight, fontWeight } from '../atoms/fontWeight'

type Color = 'blue' | 'gray' | 'orange' | 'red' | 'green'

const colorClasses = (color: Color, clickable?: boolean) => ({
  blue: { 'bg-info text-info-content': true, 'hover:bg-info/80 hover:text-info-content': clickable },
  gray: { 'bg-base-200 text-base-200-content': true, 'hover:bg-base-300 hover:text-base-300-content': clickable },
  orange: { 'bg-orange-500 text-orange-700': true, 'hover:bg-orange-600 hover:text-orange-800': clickable },
  red: { 'bg-red-500 text-red-700': true, 'hover:bg-red-600 hover:text-red-800': clickable },
  green: { 'bg-green-500 text-green-700': true, 'hover:bg-green-600 hover:text-green-800': clickable },
})[color]

type PillProps = {
  as?: React.ElementType
  children: React.ReactNode
  className?: string
  size?: Size
  weight?: FontWeight
  color?: Color
  rounded?: boolean
  clickable?: boolean
}

export const Pill = forwardRef<HTMLDivElement, PillProps>((props, ref) => {
  const { children, className, size, weight, color, rounded, clickable, ...rest } = props
  const AsComponent = props.as || 'div'
  const paddingSize = size ?? 'md'
  return (
    <AsComponent ref={ref} className={clsx(
      textSize(size ?? 'md'),
      fontWeight(weight ?? 'medium'),
      colorClasses(color ?? 'blue', clickable),
      paddingXSize(increase(paddingSize, 2)),
      paddingYSize(paddingSize),
      rounded && 'rounded-full',
      !rounded && 'rounded-md',
      'inline-block',
      clickable && 'cursor-pointer',
      className
      )} {...rest}>
      {children}
    </AsComponent>
  )
})
