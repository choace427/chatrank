import { forwardRef } from 'react'
import clsx from 'clsx'
import { styled } from '@chatrank/styled'
import { paddingSize, type Size } from '../atoms/size'

interface BaseCardProps {
  /** Optional variant for different card styles */
  variant?: 'default' | 'outline' | 'ghost'
  padding?: boolean | Size
}

export interface CardProps extends BaseCardProps, React.HTMLAttributes<HTMLDivElement> {
  /** Whether to add hover effects */
  hoverable?: boolean
}

const CardComponent = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', hoverable = false, padding, ...props }, ref) => {
    let paddingParsed: Size = 'none'
    if (typeof padding === 'boolean') {
      paddingParsed = padding ? 'md' : 'none'
    } else if (padding !== undefined) {
      paddingParsed = padding
    }
    return (
      <div
        ref={ref}
        tabIndex={hoverable ? 0 : undefined}
        className={clsx(
          paddingSize(paddingParsed),
          'rounded-lg',
          {
            'bg-white shadow-sm': variant === 'default',
            'border border-gray-200': variant === 'outline',
            'bg-gray-50': variant === 'ghost',
            'transition-shadow hover:shadow-md cursor-pointer': hoverable,
          },
          className
        )}
        {...props}
      />
    )
  }
)

CardComponent.displayName = 'Card'

const CardTitle = styled.div('text-lg font-semibold')

export interface CardButtonProps extends BaseCardProps, React.ButtonHTMLAttributes<HTMLButtonElement> {}

const Button = forwardRef<HTMLButtonElement, CardButtonProps>(
  ({ className, variant = 'default', padding, ...props }, ref) => {
    let paddingParsed: Size = 'none'
    if (typeof padding === 'boolean') {
      paddingParsed = padding ? 'md' : 'none'
    } else if (padding !== undefined) {
      paddingParsed = padding
    }
    return (
      <button
        ref={ref}
        className={clsx(
          paddingSize(paddingParsed),
          'rounded-lg',
          {
            'bg-white shadow-sm': variant === 'default',
            'border border-gray-200': variant === 'outline',
            'bg-gray-50': variant === 'ghost',
            'transition-shadow hover:shadow-md cursor-pointer': true,
          },
          className
        )}
        {...props}
      />
    )
  }
)

Button.displayName = 'Card.Button'

export interface CardRadioProps extends BaseCardProps, React.InputHTMLAttributes<HTMLInputElement> {
  labelProps?: React.LabelHTMLAttributes<HTMLLabelElement>
}
const Radio = forwardRef<HTMLInputElement, CardRadioProps>(
  ({ className, variant = 'default', padding, children, labelProps, ...props }, ref) => {
    let paddingParsed: Size = 'none'
    if (typeof padding === 'boolean') {
      paddingParsed = padding ? 'md' : 'none'
    } else if (padding !== undefined) {
      paddingParsed = padding
    }
    return (
      <label
        className={clsx(
          paddingSize(paddingParsed),
          'rounded-lg',
          {
            'bg-white shadow-sm border-2': variant === 'default',
            'bg-gray-50': variant === 'ghost',
            'transition-shadow hover:shadow-md cursor-pointer': true,
            'border-orange-500': props.checked,
            'border-white': !props.checked,
          },
          className
        )}
        {...labelProps}
      >
        <input ref={ref} type="radio" className='sr-only' {...props} />
        {children}
      </label>
    )
  }
)

Radio.displayName = 'Card.Radio'

export const Card = Object.assign(CardComponent, { Title: CardTitle, Button, Radio })
