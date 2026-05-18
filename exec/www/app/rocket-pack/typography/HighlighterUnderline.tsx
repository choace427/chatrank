import { forwardRef, type ElementType, type ReactNode } from 'react'
import clsx from 'clsx'

type Color = 'orange' | 'white'
type Width = 'normal' | 'thick' | 'thin'
type Position = 'normal' | 'low'

type HighlighterUnderlineProps = {
  as?: ElementType
  children: ReactNode
  className?: string
  color?: Color
  width?: Width
  position?: Position
}

export const HighlighterUnderline = forwardRef<HTMLSpanElement, HighlighterUnderlineProps>((props, ref) => {
  const { children, className, color = 'orange', width = 'normal', position = 'normal', ...rest } = props
  const AsComponent = props.as || 'span'

  return (
    <AsComponent 
      ref={ref} 
      className={clsx(
        'relative inline-block',
        className
      )} 
      {...rest}
    >
      <svg
        className={clsx("absolute left-0 right-0 h-[0.8em] w-full -rotate-[2deg] origin-left", {
          '-bottom-[0.2em]': position === 'normal',
          '-bottom-[0.4em]': position === 'low',
        })}
        preserveAspectRatio="none"
        viewBox="0 0 100 40"
        aria-hidden="true"
      >
        <path
          d="M0 20 Q25 18, 50 20 T100 20"
          className={clsx("stroke-[round] fill-none", {
            'stroke-orange-500/20': color === 'orange',
            'stroke-white/20': color === 'white',
            'stroke-[28]': width === 'normal',
            'stroke-[32]': width === 'thick',
            'stroke-[18]': width === 'thin',
          })}
        />
        <path
          d="M0 20 Q25 22, 50 20 T100 20"
          className={clsx("stroke-[round] fill-none", {
            'stroke-orange-500/20': color === 'orange',
            'stroke-white/20': color === 'white',
            'stroke-[32]': width === 'normal',
            'stroke-[36]': width === 'thick',
            'stroke-[24]': width === 'thin',
          })}
        />
      </svg>
      <span>{children}</span>
    </AsComponent>
  )
})
