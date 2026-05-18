import { useRef, useState, useEffect } from 'react'
export const useHoverGroup = () => {
  const ref = useRef<HTMLElement>(null)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const handleMouseEnter = () => setHovered(true)
    const handleMouseLeave = () => setHovered(false)
    if (ref.current) {
      ref.current.addEventListener('mouseenter', handleMouseEnter)
      ref.current.addEventListener('mouseleave', handleMouseLeave)
    }
    return () => {
      if (ref.current) {
        ref.current.removeEventListener('mouseenter', handleMouseEnter)
        ref.current.removeEventListener('mouseleave', handleMouseLeave)
      }
    }
  }, [ref])

  return { ref, hovered, setHovered }
}
