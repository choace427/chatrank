import { forwardRef } from 'react'
import clsx from 'clsx'

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Optional error message to display */
  error?: string
  /** Optional helper text to display below textarea */
  helperText?: string
  /** Custom container class name */
  containerClassName?: string
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ className, containerClassName, error, helperText, disabled, ...props }, ref) => {
    return (
      <div className={containerClassName}>
        <textarea
          ref={ref}
          className={clsx(
            'w-full rounded-md border bg-white px-4 py-2 text-sm transition-colors',
            'placeholder:text-gray-400',
            'focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500',
            'disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500',
            error ? 'border-red-500' : 'border-gray-300',
            className
          )}
          disabled={disabled}
          {...props}
        />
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

TextArea.displayName = 'TextArea'
