import { useMemo } from 'react'
import { styled } from '@chatrank/styled'

const parser = (str: string) => {
  let i = 0;
  const chunks: { text: string, active: boolean }[] = []
  while (i < str.length) {
    const start = str.indexOf('{{', i)
    const end = (start === -1) ? -1 : str.indexOf('}}', start + 2)
    if (start === -1 || end === -1) {
      chunks.push({ text: str.slice(i), active: false })
      return chunks
    }
    if (start > i) {
      chunks.push({ text: str.slice(i, start), active: false })
    }
    chunks.push({ text: str.slice(start + 2, end), active: true })
    i = end + 2
  }
  return chunks
}

type TemplateTitleProps = {
  children: string
  className?: string
  indent?: boolean
  noColor?: boolean
}
export const TemplateTitle = ({ children, className, indent, noColor }: TemplateTitleProps) => {
  const segments = useMemo(() => parser(children), [children])
  const showColor = noColor !== true
  return (
    <span className={className}>
      {segments.map((segment, i) => (
        <span
          key={i}
          className={styled.cx({
            'inline px-1 py-0.5 rounded-sm bg-info text-info-content': showColor && segment.active,
            '-ml-1': indent && i === 0 && showColor && segment.active,
            'opacity-50': !showColor && segment.active,
          })}
        >
          {segment.text}
        </span>
      ))}
    </span>
  )
}
