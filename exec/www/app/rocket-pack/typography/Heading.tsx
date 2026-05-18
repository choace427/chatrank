import { forwardRef, type ElementType, type ReactNode } from 'react'
import clsx from 'clsx'

type HeadingSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl' | '7xl'
type HeadingWeight = 'normal' | 'medium' | 'semibold' | 'bold'

const sizeClasses: Record<HeadingSize, string> = {
  'sm': 'text-lg',
  'md': 'text-xl',
  'lg': 'text-2xl',
  'xl': 'text-3xl',
  '2xl': 'text-4xl',
  '3xl': 'text-5xl',
  '4xl': 'text-6xl',
  '5xl': 'text-7xl',
  '6xl': 'text-8xl',
  '7xl': 'text-9xl'
}

const weightClasses: Record<HeadingWeight, string> = {
  'normal': 'font-normal',
  'medium': 'font-medium',
  'semibold': 'font-semibold',
  'bold': 'font-bold'
}

type HeadingProps = {
  as?: ElementType
  children: ReactNode
  className?: string
  size?: HeadingSize
  level?: 1 | 2 | 3 | 4 | 5 | 6
  weight?: HeadingWeight
}

const HeadingCore = forwardRef<HTMLHeadingElement, HeadingProps>((props, ref) => {
  const { children, className, size = '3xl', level = 1, weight = 'normal', ...rest } = props
  const AsComponent = props.as || `h${level}`

  return (
    <AsComponent 
      ref={ref} 
      className={clsx(
        sizeClasses[size],
        weightClasses[weight],
        'font-serif text-content-primary',
        'font-georgia',
        className
      )} 
      style={{ fontFamily: 'Georgia, serif' }}
      {...rest}
    >
      {children}
    </AsComponent>
  )
})

const Bar = forwardRef<HTMLDivElement, { className?: string, children: ReactNode }>((props, ref) => (
  <div ref={ref} className={clsx('flex items-center gap-4', props.className)}>
    {props.children}
  </div>
))

const TitleSection = forwardRef<HTMLDivElement, { className?: string, children: ReactNode }>((props, ref) => (
  <div ref={ref} className={clsx('grow', props.className)}>
    {props.children}
  </div>
))

const Actions = forwardRef<HTMLDivElement, { className?: string, children: ReactNode }>((props, ref) => (
  <div ref={ref} className={clsx('flex items-center gap-2', props.className)}>
    {props.children}
  </div>
))

export const Heading = Object.assign(HeadingCore, {
  Bar,
  TitleSection,
  Actions
})
