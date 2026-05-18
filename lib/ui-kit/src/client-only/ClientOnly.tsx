import { useState, useEffect, JSX } from 'react'

type Props = {
  children: JSX.Element
  fallback?: JSX.Element
}

export const ClientOnly = (props: Props) => {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(typeof document !== 'undefined')
  }, [])

  if (!isClient) {
    return props.fallback ?? null
  }

  return (
    <>
      {props.children}
    </>
  )
}