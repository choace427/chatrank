import { styled } from '@chatrank/styled'
import { Dialog, Button } from '@chatrank/ui-kit'
import { DefaultFilters } from './TemplateBrowserSidecar'
import { useState } from 'react'
import { PreambleStep } from './ai-template-steps/Preamble'
import { ScanningArticlesStep } from './ai-template-steps/ScanningArticles'
import { ChooseAnArticleStep } from './ai-template-steps/ChooseAnArticle'
import { useBrandAndOrganization } from '~/services/session/useSession'
import { useTrpc } from '~/infra/trpc'
import { useSnapshotDateOrThrow } from '~/state/hooks/useSnapshotDate'

export type OptimizeFor = {
  promptId?: string
  topic?: string
}

const TyperContainer = styled.div('space-y-3 shrink-1 grow-1 overflow-y-scroll relative')
const BodyContainer = styled.div('space-y-3 shrink-1 grow-1 overflow-y-scroll relative')
export type AiTemplateProps = {
  onClose: () => void
  optimizeFor?: OptimizeFor
  filterHints?: DefaultFilters
}

export const AiTemplate = (props: AiTemplateProps) => {
  const { onClose, optimizeFor, filterHints } = props 
  const trpc = useTrpc()
  const { brand } = useBrandAndOrganization()
  const snapshotDate = useSnapshotDateOrThrow()
  const [step, setStep] = useState(0)
  const [, setSelectedUrl] = useState<string | null>(null)
  const { data: topArticles } = trpc.suggestions.loadTopArticlesForAiTemplate.useQuery({
      brandId: brand.id,
      date: snapshotDate,
      topic: optimizeFor?.topic,
      promptId: optimizeFor?.promptId,
      contentFormats: filterHints?.contentFormats,
      contentPlacements: filterHints?.contentPlacements,
      contentSourceTypes: filterHints?.contentSourceTypes,
      limit: 3,
    })
  return (
    <>
      <Dialog.Body>
        <Dialog.Title>
          Generate Template with AI
        </Dialog.Title>
        <BodyContainer>
          <TyperContainer>
            {step >= 0 && <PreambleStep onComplete={() => setStep(1)} />}
            {step >= 1 && <ScanningArticlesStep onComplete={() => setStep(2)} />}
            {step >= 2 && <ChooseAnArticleStep onComplete={() => setStep(3)} onSelect={setSelectedUrl}  topArticles={topArticles ?? []} />}
            {step >= 3 && <div>boom</div>}
          </TyperContainer>
        </BodyContainer>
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
      </Dialog.Footer>
    </>
  )
}
