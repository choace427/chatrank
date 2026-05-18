import { useRef, type RefObject } from "react"

const sections = [
  'top',
  'select-prompt',
  'prompt-results',
  'rankings',
  'brand-perception',
] as const

export type Section = typeof sections[number]

const refs: Partial<Record<Section, RefObject<HTMLElement | null>>> = {}

export const useJumpToSection = () => {
  return (key: Section, delay: number = 0) => {
    const ref = refs[key]
    console.log('SCROLL TO', key, ref)
    if (!ref) {
      throw new Error(`Unknown section ${key}`)
    }

    setTimeout(() => {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, delay)
  }
}

export const useSectionRef = <ElementType extends HTMLElement>(section: Section) => {
  const ref = useRef<ElementType | null>(null)
  refs[section] = ref
  return ref 
}