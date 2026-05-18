import { forwardRef, type ElementType, type ReactNode } from 'react'
import clsx from 'clsx'

type TextSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
type TextWeight = 'normal' | 'medium' | 'semibold' | 'bold'

const sizeClasses: Record<TextSize, string> = {
  'xs': 'text-xs',
  'sm': 'text-sm',
  'md': 'text-base',
  'lg': 'text-lg',
  'xl': 'text-xl',
  '2xl': 'text-2xl'
}

const weightClasses: Record<TextWeight, string> = {
  'normal': 'font-normal',
  'medium': 'font-medium',
  'semibold': 'font-semibold',
  'bold': 'font-bold'
}

type TextProps = {
  as?: ElementType
  children: ReactNode
  className?: string
  size?: TextSize
  weight?: TextWeight
} & React.HTMLAttributes<HTMLDivElement>

export const Text = forwardRef<HTMLDivElement, TextProps>((props, ref) => {
  const { children, className, size = 'md', weight = 'normal', ...rest } = props
  const AsComponent = props.as || 'p'

  return (
    <AsComponent 
      ref={ref} 
      className={clsx(
        sizeClasses[size],
        weightClasses[weight],
        'text-content-primary',
        className
      )} 
      {...rest}
    >
      {children}
    </AsComponent>
  )
})
