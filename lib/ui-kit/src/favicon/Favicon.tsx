import { useState, useMemo, useEffect } from 'react'
import { styled } from '@chatrank/styled'

type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

const FaviconWrapper = styled.div<{ size?: Size }>(props => ({
  'bg-gray-200 rounded flex items-center justify-center overflow-hidden': true,
  'size-4': props.size === 'xs',
  'size-5': props.size === 'sm',
  'size-6': props.size === 'md' || !props.size,
  'size-8': props.size === 'lg',
  'size-10': props.size === 'xl',
}), ['size'])

type FaviconProps = {
  domain?: string | null
  alt: string
  className?: string
  errorIcon?: React.ReactNode
  size?: Size
}

const FaviconCore = ({ domain, alt, className, errorIcon, size }: FaviconProps) => {
  const [state, setState] = useState('loading')
  const encodedDomain = useMemo(() => {
    return domain?.replace(/^https?:\/\//, '').replace(/\/.*/, '') ?? ''
  }, [domain])

  useEffect(() => {
    setState('loading')
  }, [domain])

  return (
    <FaviconWrapper size={size} className={className}>
      {state === 'error' && errorIcon}
      {state !== 'error' && (
        <img
          alt={alt}
          src={`https://chatrank.ai/util/favicon?url=${encodedDomain}`}
          onError={() => setState('error')}
          onLoad={() => setState('success')}
          className={state === 'error' ? 'w-full h-full opacity-0' : 'w-full h-full'}
        />
      )}
    </FaviconWrapper>
  )
}

const FacePileWrapper = styled.div<{ size?: Size }>(props => ({
  'flex flex-row items-center': true,
  'gap-3': props.size === 'xl',
  'gap-2': props.size === 'lg',
  'gap-1': props.size === 'md',
  'gap-0.5': props.size === 'sm' || props.size === 'xs',
}), ['size'])

type FacePileProps = {
  items: { domain: string; alt: string }[]
  className?: string
  containerClassName?: string
  errorIcon?: React.ReactNode
  size?: Size
}

const FacePile = ({ items, className, containerClassName, errorIcon, size }: FacePileProps) => {
  return (
    <FacePileWrapper size={size} className={containerClassName}>
      {items.map((item, index) => (
        <FaviconCore key={index} domain={item.domain} alt={item.alt} size={size} className={className} errorIcon={errorIcon} />
      ))}
    </FacePileWrapper>
  )
}

export const Favicon = Object.assign(FaviconCore, {
  FacePile,
})

