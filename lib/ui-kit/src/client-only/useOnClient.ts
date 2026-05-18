import { useEffect, useRef } from 'react'

export const useOnClient = (cb: () => void, env: boolean | string = 'production') => {
  useEffect(() => {
    if (env !== true && process.env.NODE_ENV !== env) {
      return
    }
    cb()
  }, [])
}

export const useOnClientOnce = (cb: () => void, env: boolean | string = 'production') => {
  const hasRun = useRef(false)
  useEffect(() => {
    if (env !== true && process.env.NODE_ENV !== env) {
      return
    }
    if (hasRun.current) {
      return
    }
    hasRun.current = true
    cb()
  }, [])
}
