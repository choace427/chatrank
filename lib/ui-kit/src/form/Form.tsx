import { forwardRef, createContext, useContext, useState } from 'react';

type FormData = {
  isSubmitting: boolean,
}

const FormContext = createContext<FormData | null>(null)

type ExtraProps = {
  onSubmit?: ((args: { event: React.FormEvent<HTMLFormElement> }) => Promise<void> | void)
}

export const Form = forwardRef<HTMLFormElement, React.FormHTMLAttributes<HTMLFormElement> & ExtraProps>((props, ref) => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  return (
    <FormContext.Provider value={{ isSubmitting }}>
      <form
        ref={ref}
        {...props}
        onSubmit={e => {
          e.stopPropagation()
          e.preventDefault()
          const handler = async () => {
            if (isSubmitting) {
              return
            }
            setIsSubmitting(true)
            try {
              await props.onSubmit?.({ event: e })
            } finally {
              setIsSubmitting(false)
            }
          }

          handler()
          return false
        }}
      />
    </FormContext.Provider>
  )
})

export const useFormContext = () => useContext(FormContext)
