import { forwardRef } from 'react'
import clsx from 'clsx'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Optional error message to display */
  error?: string
  /** Optional helper text to display below input */
  helperText?: string
  /** Optional left icon component */
  leftIcon?: React.ReactNode
  /** Optional right icon component */
  rightIcon?: React.ReactNode
  /** Custom container class name */
  containerClassName?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ 
    className,
    containerClassName,
    error,
    helperText,
    leftIcon,
    rightIcon,
    disabled,
    ...props
  }, ref) => {
    return (
      <div className={containerClassName}>
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            className={clsx(
              'w-full rounded-md border bg-white px-4 py-2 text-sm transition-colors',
              'placeholder:text-gray-400',
              'focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500',
              'disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500',
              error ? 'border-red-500' : 'border-gray-300',
              leftIcon && 'pl-12',
              rightIcon && 'pr-12',
              className
            )}
            disabled={disabled}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
              {rightIcon}
            </div>
          )}
        </div>
        {(error || helperText) && (
          <p 
            className={clsx(
              'mt-1 text-sm',
              error ? 'text-red-500' : 'text-gray-500'
            )}
          >
            {error || helperText}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
