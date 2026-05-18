import clsx from "clsx"
import { forwardRef, useState } from "react"
import { Link, LinkProps } from 'react-router'
import { useUiKitConfiguraiton } from '../configuration/UiKitConfiguration'
import { styled } from '@chatrank/styled'
import { NavArrowRight as NavArrowRightIcon, NavArrowLeft as NavArrowLeftIcon } from 'iconoir-react'
import { useFormContext } from '../form/Form'

type ButtonCommonProps = {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'danger' | 'danger-secondary'
  size?: 'xs' | 'sm' | 'md' | 'lg'
  icon?: React.ReactNode
  disabled?: boolean
  submitting?: boolean
  inline?: boolean
  frameLeft?: boolean
}

type ButtonProps = React.ComponentProps<"button"> & ButtonCommonProps

const classBuilder = (props: ButtonCommonProps, additionalClassName: string | undefined) => clsx(
  'select-none flex-row items-center justify-between outline-none group data-[submitting=true]:animate-pulse',
  'font-medium py-1.5 px-3 transition-colors',
  {
    'inline-flex': props.inline,
    'flex': !props.inline,
    'bg-gradient-to-r from-orange-500 to-orange-600 text-white data-[disabled-state=enabled]:hover:from-orange-600 data-[disabled-state=enabled]:focus:from-orange-600 data-[disabled-state=enabled]:hover:to-orange-700 data-[disabled-state=enabled]:focus:to-orange-700': !props.variant || props.variant === 'primary',
    'bg-white text-gray-600 border border-gray-200 data-[disabled-state=enabled]:hover:bg-gray-100 data-[disabled-state=enabled]:focus:bg-gray-50': props.variant === 'secondary',
    'bg-gray-100 text-gray-600 data-[disabled-state=enabled]:hover:bg-gray-200 data-[disabled-state=enabled]:focus:bg-gray-200': props.variant === 'tertiary',
    'bg-red-500 text-white data-[disabled-state=enabled]:hover:bg-red-600 data-[disabled-state=enabled]:focus:bg-red-600': props.variant === 'danger',
    'text-red-600 data-[disabled-state=enabled]:hover:bg-red-100 data-[disabled-state=enabled]:focus:bg-red-100': props.variant === 'danger-secondary',
    'py-0.5 px-1 text-xs rounded-sm gap-1': props.size === 'xs',
    '-ml-1': props.frameLeft && (props.size === 'xs'),
    'py-1 px-2 text-sm rounded-sm gap-1': props.size === 'sm',
    '-ml-2': props.frameLeft && (props.size === 'sm'),
    'py-1.5 px-3 text-sm rounded-md gap-1': !props.size || props.size === 'md',
    '-ml-3':  props.frameLeft && (!props.size ||props.size === 'md'),
    'py-2 px-4 text-base rounded-lg gap-2': props.size === 'lg',
    '-ml-4': props.frameLeft && (props.size === 'lg'),
    'opacity-30 cursor-not-allowed': props.disabled,
    'cursor-pointer': !props.disabled,
  },
  additionalClassName
)

const CoreButton = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const { children, className, variant: userVariant, size, icon, disabled: userDisabled, onClick, submitting: userSubmitting, ...rest } = props
  const [loading, setLoading] = useState(false)
  const formContext = useFormContext()
  const isFormLoading = (props.type === 'submit' && formContext?.isSubmitting)
  const submitting = userSubmitting || isFormLoading || loading
  const disabled = userDisabled || submitting

  return (
    <button
      ref={ref}
      type={props.type || 'button'}
      data-disabled-state={disabled ? 'disabled' : 'enabled'}
      data-submitting={submitting}
      className={classBuilder(props, className)}
      onClick={async e => {
        e.stopPropagation()
        if (disabled) {
          return
        }
        const result = onClick?.(e)
        if (result && result as unknown instanceof Promise) {
          setLoading(true)
          try {
            await result
          } finally {
            setLoading(false)
          }
        }
      }}
      {...rest}
    >
      {children}
      {icon}
    </button>
  )
})

CoreButton.displayName = 'Button'

type AnchorButtonProps = React.ComponentProps<"a"> & ButtonCommonProps

const AnchorButton = forwardRef<HTMLAnchorElement, AnchorButtonProps>((props, ref) => {
  const { children, className, variant: userVariant, size, icon, disabled: userDisabled, onClick, ...rest } = props
  const disabled = userDisabled
  return (
    <a
      ref={ref}
      data-disabled-state={disabled ? 'disabled' : 'enabled'}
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

AnchorButton.displayName = 'AnchorButton'

type LinkButtonProps = LinkProps & ButtonCommonProps

const LinkButton = forwardRef<HTMLAnchorElement, LinkButtonProps>((props, ref) => {
  const { children, className, variant: userVariant, size, icon, disabled: userDisabled, onClick, ...rest } = props
  const disabled = userDisabled

  const LinkComponent = useUiKitConfiguraiton().LinkComponent || Link

  return (
    <LinkComponent
      data-disabled-state={disabled ? 'disabled' : 'enabled'}
      ref={ref}
      className={classBuilder(props, className)}
      {...rest}
    >
      {children}
      {icon}
    </LinkComponent>
  )
})

LinkButton.displayName = 'LinkButton'

// TODO these shouldn't animate if button is disabled
const NavArrowRight = styled(NavArrowRightIcon)<{ hiddenUntilHover?: boolean }>((props) => ({
  'w-4 h-4 group-hover:translate-x-1 transition-transform duration-300': true,
  'opacity-0 group-hover:opacity-100 transition-opacity': props.hiddenUntilHover,
}), ['hiddenUntilHover'])

const NavArrowLeft = styled(NavArrowLeftIcon)<{ hiddenUntilHover?: boolean }>((props) => ({
  'w-4 h-4 group-hover:-translate-x-1 transition-transform duration-300': true,
  'opacity-0 group-hover:opacity-100 transition-opacity': props.hiddenUntilHover,
}), ['hiddenUntilHover'])

export const Button = Object.assign(CoreButton, {
  Anchor: AnchorButton,
  Link: LinkButton,
  NavArrowRight,
  NavArrowLeft,
})
