import { useRef, useEffect } from 'react'

type Opts = {
  transitionOnEnter?: boolean
  transitionOnExit?: boolean
}

export const useChange = <T>(value: T, onChange: (oldValue: T, newValue: T, stage: 'enter' | 'exit' | 'update') => void, opts?: Opts) => {
  const ref = useRef(value)
  const firstRender = useRef(true)
  const { transitionOnEnter = true, transitionOnExit = true } = opts ?? {}
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      if (transitionOnEnter) {
        onChange(ref.current, value, 'enter')
      }
      return
    }
    if (ref.current !== value) {
      onChange(ref.current, value, 'update')
      ref.current = value
    }

    return () => {
      if (transitionOnExit) {
        onChange(value, ref.current, 'exit')
      }
    }
  }, [value])
  return value
}
