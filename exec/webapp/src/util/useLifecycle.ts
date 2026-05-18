import { useEffect, useRef } from "react";

export const useLifecycle = (cb: () => () => void): void => {
  const hasInitialized = useRef(false)
  const unmountCb = useRef(() => {})
  const isAlive = useRef(true)

  useEffect(() => {
    if (!hasInitialized.current) {
      unmountCb.current = cb()
      hasInitialized.current = true
    }
    isAlive.current = true
    return () => {
      isAlive.current = false
      setTimeout(() => {
        if (!isAlive.current) {
          unmountCb.current()
        }
      }, 10)
    }
  }, [])
}
