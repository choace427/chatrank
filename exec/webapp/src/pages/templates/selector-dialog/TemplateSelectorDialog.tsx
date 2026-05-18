import { Dialog } from '@chatrank/ui-kit'
import { useChange } from '@/util/useChange'

import { Dispatch, SetStateAction } from 'react'
import { TemplateBrowserSidecar, type DefaultFilters } from './TemplateBrowserSidecar'
import { useSemiControlledState } from '@/util/useSemiControlledState'
import { AiTemplate, type OptimizeFor } from './AiTemplate'
import { CuratedTemplate } from './CuratedTemplate'
import { TemplateEmptyState } from './TemplateEmptyState'

export type TemplateSelectorDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  defaultSelectedTemplateId?: string | null | undefined
  selectedTemplateId?: string | null | undefined
  onSelect?: Dispatch<SetStateAction<string | null>> | undefined
  defaultTemplateSelectorFilters?: DefaultFilters
  optimizeFor?: OptimizeFor
}

export const TemplateSelectorDialog = (props: TemplateSelectorDialogProps) => {
  const { open, setOpen, optimizeFor, defaultSelectedTemplateId, selectedTemplateId: selectedTemplateIdProp, onSelect: onSelectProp, defaultTemplateSelectorFilters } = props
  const [selectedTemplateId, setSelectedTemplateId] = useSemiControlledState<null | string>(defaultSelectedTemplateId ?? null, selectedTemplateIdProp, onSelectProp)
  const supportsAi = !!(optimizeFor?.promptId || optimizeFor?.topic)
  useChange(open, (wasOpen, isOpen) => {
    if (!wasOpen && isOpen) {
      setSelectedTemplateId(selectedTemplateIdProp ?? defaultSelectedTemplateId ?? (supportsAi ? 'ai' : null))
    }
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content className='max-w-5xl'>
          <Dialog.SplitBodyContainer>
            <Dialog.SplitBodyContainerChild>
              <Dialog.Body>
                <TemplateBrowserSidecar
                  supportsAi={supportsAi}
                  selectedTemplateId={selectedTemplateId}
                  onSelect={setSelectedTemplateId}
                  defaultFilters={defaultTemplateSelectorFilters}
                />
              </Dialog.Body>
            </Dialog.SplitBodyContainerChild>
            <Dialog.SplitBodyContainerChild grow>
              {selectedTemplateId === 'ai' && (
                <AiTemplate onClose={() => setOpen(false)} optimizeFor={optimizeFor} filterHints={defaultTemplateSelectorFilters} />
              )}
              {selectedTemplateId && selectedTemplateId !== 'ai' && (
                <CuratedTemplate selectedTemplateId={selectedTemplateId} onClose={() => setOpen(false)} />
              )}
              {!selectedTemplateId && (
                <TemplateEmptyState onClose={() => setOpen(false)} />
              )}
            </Dialog.SplitBodyContainerChild>
          </Dialog.SplitBodyContainer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  )
}
