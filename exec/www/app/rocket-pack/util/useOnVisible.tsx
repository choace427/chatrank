import { useState, useEffect, useRef } from 'react'

export const useOnVisible = (cb: () => void, ref: React.RefObject<HTMLElement | null>) => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          cb()
          setIsVisible(true)
        }
      })
    })
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [ref])

  return isVisible
}

export const useOnVisibleOnce = (cb: () => void, ref: React.RefObject<HTMLElement | null>) => {
  const hasRun = useRef(false)
  useOnVisible(() =>{
    if (!hasRun.current) {
      cb()
      hasRun.current = true
    }
  }, ref)
}
