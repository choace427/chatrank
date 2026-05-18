import { styled } from '@chatrank/styled'
import { ClientOnly, Dialog, Button, Tooltip, Pill } from '@chatrank/ui-kit'
import { useTrpc } from '@/infra/trpc'

import { useMemo, useState } from 'react'
import { Markdown } from '@chatrank/rich-text'
import { TemplateTitle } from '../common/TemplateTitle'
import { contentTaxonomies } from '@chatrank/interface'
import { Copy, CheckCircleSolid } from 'iconoir-react'

const KeyValueContainer = styled.div('flex flex-col gap-2 mt-3')
const KeyValue = styled.div('flex flex-row items-center gap-2 text-xs')
const Key = styled.div('text-gray-500')
const Value = styled.div('flex flex-row flex-wrap gap-1')
const CopySuccessOverlay = styled.div<{ visible: boolean }>((props) => ({
  'absolute top-0 left-0 w-full h-full flex items-center justify-center bg-white/80 text-green-500 transition-opacity': true,
  'hidden opacity-0': !props.visible,
  'opacity-100': props.visible,
}), ['visible'])

const BodyContainer = styled.div('space-y-3 shrink-1 grow-1 overflow-y-scroll relative')
export type CuratedTemplateProps = {
  selectedTemplateId: string
  onClose: () => void
}

export const CuratedTemplate = (props: CuratedTemplateProps) => {
  const trpc = useTrpc()
  const { selectedTemplateId, onClose } = props
  const [showCopySuccess, setShowCopySuccess] = useState(false)
  const { data } = trpc.templates.searchTemplates.useQuery({ query: '' })
  const templates = useMemo(() => data || [], [data])
  const selectedTemplate = useMemo(() => templates.find(template => template.id === selectedTemplateId), [templates, selectedTemplateId])
  const templateMarkdownContent = useMemo(() => (selectedTemplate?.content ?? '').replace(/\{\{*(.*?)\}\}/g, (_, content) => {
    return `{% templateItem %}${content}{% /templateItem %}`
  }), [selectedTemplate])

  const metadata = useMemo(() => {
    const contentPlacements = selectedTemplate?.contentPlacements.map(contentTaxonomies.parseContentPlacement) ?? []
    const contentFormats = selectedTemplate?.contentFormats.map(contentTaxonomies.parseContentFormat) ?? []
    const contentSourceTypes = selectedTemplate?.contentSourceTypes.map(contentTaxonomies.parseContentSourceType) ?? []
    return [
      { title: 'Content Placement', values: contentPlacements.map(p => contentTaxonomies.Taxonomies.ContentPlacement[p]) },
      { title: 'Content Format', values: contentFormats.map(f => contentTaxonomies.Taxonomies.ContentFormat[f]) },
      { title: 'Content Source Type', values: contentSourceTypes.map(s => contentTaxonomies.Taxonomies.ContentSourceType[s]) },
    ]
  }, [selectedTemplate])

  return (
    <>
      <Dialog.Body>
        <Dialog.Title>
          <TemplateTitle noColor>{selectedTemplate?.name ?? ''}</TemplateTitle>
        </Dialog.Title>
        <Dialog.Description>
          {selectedTemplate?.description ?? ''}
          <KeyValueContainer>
            {metadata.map(({ title, values }) => (
              <KeyValue key={title}>
                <Key>{title}:</Key>
                <Value>
                  {values.map(v => (
                    <Tooltip key={v.name} content={v.description}>
                      <Pill size="xs" color="gray">
                        {v.name}
                      </Pill>
                    </Tooltip>
                  ))}
                </Value>
              </KeyValue>
            ))}
          </KeyValueContainer>
        </Dialog.Description>
        <BodyContainer>
          <ClientOnly>
            <Markdown content={templateMarkdownContent} />
          </ClientOnly>
        </BodyContainer>
        <CopySuccessOverlay visible={showCopySuccess}>
          <CheckCircleSolid className="w-12 h-12" />
        </CopySuccessOverlay>
      </Dialog.Body>
      <Dialog.Close onClick={onClose} />
      <Dialog.Footer>
        <Button
          size="sm"
          variant="tertiary"
          onClick={async () => {
            onClose()
          }}
        >
          Close
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={async () => {
            await navigator.clipboard.writeText(`# ${selectedTemplate?.name}\n\n${selectedTemplate?.content || ''}`)
            setShowCopySuccess(true)
            setTimeout(() => {
              setShowCopySuccess(false)
              onClose()
            }, 1000)
          }}
        >
          <Copy className="w-4 h-4" />
          Copy Template
        </Button>
      </Dialog.Footer>
    </>
  )
}
