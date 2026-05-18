import { forwardRef } from 'react'
import clsx from 'clsx'

type ButtonCommonProps = {
  variant?: 'primary' | 'secondary'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  icon?: React.ReactNode
  disabled?: boolean
}

type ButtonProps = React.ComponentProps<"button"> & ButtonCommonProps
type AnchorButtonProps = React.ComponentProps<"a"> & ButtonCommonProps

const classBuilder = (props: ButtonCommonProps, additionalClassName?: string) => clsx(
  'relative inline-flex gap-2 items-center justify-center rounded-full',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
  'disabled:opacity-60 group cursor-pointer transition',
  'h-[38px] px-4 py-2',
  {
    'bg-orange-50 hover:bg-orange-100 active:bg-orange-200 text-content-primary': props.variant === 'secondary',
    'bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white': !props.variant || props.variant === 'primary'
  },
  {
    'text-xl h-[41px] px-6 py-2': props.size === 'xl',
    'text-lg h-[41px] px-6 py-2': props.size === 'lg',
    'text-md h-[41px] px-6 py-2': props.size === 'md',
    'text-sm h-[38px] px-4 py-2': props.size === 'sm',
  },
  additionalClassName
)

const CoreButton = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const { children, className, variant, icon, disabled, onClick, ...rest } = props

  return (
    <button
      ref={ref}
      disabled={disabled}
      className={classBuilder(props, className)}
      onClick={e => {
        e.stopPropagation()
        if (disabled) return
        onClick?.(e)
      }}
      {...rest}
    >
      {children}
      {icon}
    </button>
  )
})

const AnchorButton = forwardRef<HTMLAnchorElement, AnchorButtonProps>((props, ref) => {
  const { children, className, variant, icon, disabled, onClick, ...rest } = props

  return (
    <a
      ref={ref}
      className={classBuilder(props, className)}
      onClick={e => {
        e.stopPropagation()
        if (disabled) {
          e.preventDefault()
          return
        }
        onClick?.(e)
      }}
      {...rest}
    >
      {children}
      {icon}
    </a>
  )
})

export const Button = Object.assign(CoreButton, {
  Anchor: AnchorButton
})
