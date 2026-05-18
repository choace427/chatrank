import React, { useMemo } from 'react'
import Markdoc from '@markdoc/markdoc'
import { transform } from './transform'
import { components } from './tags'

type Props = {
  content: string
  formatTemplateStrings?: boolean
  size?: 'xl'
}

export const Markdown = ({ content, formatTemplateStrings, size }: Props) => {
  const templateMarkdownContent = useMemo(() => {
    if (!formatTemplateStrings) {
      return content
    }
    return content.replace(/\{\{*(.*?)\}\}/g, (_, content) => {
      return `{% templateItem %}${content}{% /templateItem %}`
    })
  }, [content, formatTemplateStrings])
  const rtn = useMemo(() => transform(templateMarkdownContent, size), [templateMarkdownContent, size])
  return <div className='prose'>{Markdoc.renderers.react(rtn, React, { components })}</div>
}
