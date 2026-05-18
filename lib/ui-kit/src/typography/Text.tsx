import { forwardRef } from 'react'
import { type Size, textSize } from '../atoms/size'
import clsx from 'clsx'
import { type FontWeight, fontWeight } from '../atoms/fontWeight'

type TextProps = {
  as?: React.ElementType
  children: React.ReactNode
  className?: string
  size?: Size
  weight?: FontWeight
}

export const Text = forwardRef<HTMLDivElement, TextProps>((props, ref) => {
  const { children, className, size, weight, ...rest } = props
  const AsComponent = props.as || 'p'
  return (
    <AsComponent ref={ref} className={clsx(
      textSize(size ?? 'md'),
      fontWeight(weight ?? 'normal'),
      className
      )} {...rest}>
      {children}
    </AsComponent>
  )
})
