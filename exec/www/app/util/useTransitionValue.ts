import { useRef, useState } from "react"

type TransitionState<T> = {
  target: T
  current: T
  isTransitioning: boolean
}

export const useTransitionValue = <T>(value: T, duration: number): TransitionState<T> => {
  const timeout = useRef<NodeJS.Timeout | null>(null)
  const state = useRef<TransitionState<T>>({
    target: value,
    current: value,
    isTransitioning: false
  })
  const [, setUpdate] = useState(0)

  if (state.current.target !== value) {
    state.current.target = value
    state.current.isTransitioning = true

    setUpdate(prev => prev + 1)

    if (timeout.current) {
      clearTimeout(timeout.current)
    }
    timeout.current = setTimeout(() => {
      setUpdate(prev => prev + 1)
      state.current.current = value
      state.current.isTransitioning = false
      timeout.current = null
    }, duration)
  }

  return state.current
}
