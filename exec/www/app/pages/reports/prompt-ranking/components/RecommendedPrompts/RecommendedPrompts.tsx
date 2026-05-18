import { LeftRightLayout } from '@chatrank/ui-kit'
import { useBrandName } from '~/pages/reports/prompt-ranking/hooks/userReportInputs'
import type { LoadingPromptRankingReport } from '~/pages/reports/prompt-ranking/hooks/ReportAgentContext'
import { PromptsLoadingState } from './PromptsLoadingState'
import { LoadedPrompts } from './LoadedPrompts'
import { useSectionRef } from '~/pages/reports/prompt-ranking/hooks/useSections'
import { useShowLoader } from './useShowLoader'

type RecommendedPrompts = NonNullable<LoadingPromptRankingReport['recommendedPrompts']>

export const RecommendedPrompts = () => {
  const promptsRef = useSectionRef<HTMLDivElement>('select-prompt')
  const brand = useBrandName()

  const [showLoader, setDidFinishTyper] = useShowLoader()

  return (
    <div className="">
      <div className="text-left px-6 max-lg:mt-12 lg:mx-auto lg:w-1/2">
        <LeftRightLayout>
          <LeftRightLayout.Left>
            <h2 className="text-3xl font-bold">Prompts</h2>
            <p className="mt-2 mx-auto opacity-70">
              <span>In AI chat tools, users tend to research with longer formed prompts and questions rather than short keywords.</span>
            </p>
            <p className="mt-2 mx-auto opacity-70">
              <span>{` We’ve found the top prompts that are likely to be relevant to `}</span>
              <span className="font-bold">{brand}</span>
              <span>{` or similar results.`}</span>
            </p>
            <p className="mt-2 mx-auto opacity-70">
              <span>{`Select a prompt to see how AI enabled chat tools rank your product.`}</span>
            </p>
          </LeftRightLayout.Left>
          <LeftRightLayout.Right>
            <LeftRightLayout.RightImage src="/img/robotshop-flip.png" />
          </LeftRightLayout.Right>
        </LeftRightLayout>
      </div>
      <div className="mb-10 mt-8" ref={promptsRef}>
        {showLoader && <PromptsLoadingState didFinishTyper={() => {
          setDidFinishTyper(true)
        }} />}
        {!showLoader && <LoadedPrompts />}
      </div>
    </div>
  )
}