import { styled } from '@chatrank/styled'
import { useMemo } from 'react'
import { HoverCard } from 'radix-ui'

const Highlight = styled.div<{ hasTooltip?: boolean }>(props => ({
  'inline -ml-1 px-1 py-0.5 rounded-sm bg-info text-info-content': true,
  'underline decoration-dotted': props.hasTooltip
}), ['hasTooltip'])

type Parsed = {
  text: string
  description: string | undefined
  examples: string[]
  hasExtraContent: boolean
}
const parse = (str: string): Parsed => {
  const [text, ...sections] = str.split('::')
  const result: Record<string, string[]> = {}
  for (const section of sections) {
    const firstEquals = section.indexOf('=')
    if (firstEquals === -1) {
      continue
    }
    const [key, value] = [section.slice(0, firstEquals), section.slice(firstEquals + 1)]
    result[key] = result[key] ?? []
    result[key].push(value)
  }

  const data = {
    text,
    description: result['description']?.[0],
    examples: result['example'] ?? [],
  }

  return {
    ...data,
    hasExtraContent: !!data.description || data.examples.length > 0
  }
}

type Props = {
  children: React.ReactNode
}

export const TemplateItem = ({ children }: Props) => {
  const parsed = useMemo(() => parse(children?.toString() ?? ''), [children])

  if (parsed.hasExtraContent) {
    return (
      <HoverCard.Root>
        <HoverCard.Trigger asChild>
          <Highlight hasTooltip>{parsed.text}</Highlight>
        </HoverCard.Trigger>
        <HoverCard.Portal>
          <HoverCard.Content
            className="z-50 w-64 rounded-lg bg-white p-4 shadow-lg border border-gray-200"
            sideOffset={5}
          >
            <div className="space-y-2">
              {parsed.description && (
                <>
                  <div className="font-medium text-gray-900">Description</div>
                  <p className="text-sm text-gray-600">
                    {parsed.description}
                  </p>
                </>
              )}
              {parsed.examples.length > 0 && (
                <>
                  <div className="font-medium text-gray-900">Examples</div>
                  <ul className="text-sm text-gray-600">
                    {parsed.examples.map((example, index) => (
                      <li key={index} className="block">{example}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            <HoverCard.Arrow className="fill-white" />
          </HoverCard.Content>
        </HoverCard.Portal>
      </HoverCard.Root>
    )
  }
  return <Highlight>{parsed.text}</Highlight>
}
