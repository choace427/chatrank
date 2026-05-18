import { useEffect, useRef } from 'react'

const sync = (
  ref: React.MutableRefObject<NodeJS.Timeout | null>,
  condition: () => boolean,
  callback: () => void,
  interval: number
) => {
  if (condition() && !ref.current) {
    ref.current = setInterval(callback, interval)
  } else if (!condition() && ref.current) {
    clearInterval(ref.current)
    ref.current = null
  }
}

export const useIntervalWhile = (callback: () => void, interval: number, condition: () => boolean) => {
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  sync(intervalRef, condition, callback, interval)

  useEffect(() => {
    sync(intervalRef, condition, callback, interval)
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [callback, interval, condition])
}