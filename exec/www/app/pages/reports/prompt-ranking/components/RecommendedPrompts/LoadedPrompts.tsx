import { useMemo, useState } from 'react'
import { SearchIcon, StarIcon, TrendingUpIcon } from 'lucide-react'
import { PromptSelectorDialog } from './PromptSelectorDialog'
import { NullSuspense } from '@chatrank/ui-kit'
import { useReportData, useReportFirstLoadCompleted, type LoadingPromptRankingReport } from '../../hooks/ReportAgentContext';

import { useBrandName } from '~/pages/reports/prompt-ranking/hooks/userReportInputs'
import { recommendedPromptsToHighlights } from '../../util/recommendedPromptsToHighlights'
import { getPromptRecommendationTier } from '../../util/getPromptRecommendationTier'
import { useJumpToSection } from '~/pages/reports/prompt-ranking/hooks/useSections'

type LoadedPromptsProps = {
  recommendedPrompts: NonNullable<LoadingPromptRankingReport['recommendedPrompts']>
  promptRankings: NonNullable<LoadingPromptRankingReport['promptRankings']>
  promptRelevanceScores: NonNullable<LoadingPromptRankingReport['promptRelevanceScores']>
}

export const LoadedPrompts = () => {
  const promptRankings = useReportData('promptRankings')
  const promptRelevanceScores = useReportData('promptRelevanceScores')
  const recommendedPrompts = useReportData('recommendedPrompts')
  const firstLoadCompleted = useReportFirstLoadCompleted()
  const firstLoadNullable = firstLoadCompleted ? true : null

  return (
    <NullSuspense
      values={{ recommendedPrompts, promptRankings, promptRelevanceScores, firstLoadNullable }}
      fallback={<></>}
    >
      {({ recommendedPrompts, promptRankings, promptRelevanceScores }) => (
        <InnerLoadedPrompts
          recommendedPrompts={recommendedPrompts}
          promptRankings={promptRankings}
          promptRelevanceScores={promptRelevanceScores}
        />
      )}
    </NullSuspense>
  )
}

const InnerLoadedPrompts = (props: LoadedPromptsProps) => {
  const { recommendedPrompts, promptRankings, promptRelevanceScores } = props
  const brandName = useBrandName()
  const [open, setOpen] = useState(false)
  const jumpToSection = useJumpToSection()
  
  const highlights = useMemo(() => recommendedPromptsToHighlights(
    promptRankings, recommendedPrompts, promptRelevanceScores, brandName ?? ''
  ), [recommendedPrompts, promptRankings, brandName])
  return (
    <>
      <div className="mx-auto relative overflow-x-hidden">
        <div className="max-lg:mx-[-300px] overflow-x-hidden flex flex-wrap items-center justify-center gap-2"> 
          {highlights.map(prompt => {
            const tier = getPromptRecommendationTier(prompt.rank)
            return (
              (
                <div
                  key={prompt.prompt}
                  className={`
                    px-3 py-2 rounded-full hover:bg-indigo-500/10 cursor-pointer border-2
                    inline-flex flex-row items-left justify-start gap-2 border-indigo-500
                    text-xs
                  `}
                >
                  {tier === 'unlisted' && (
                    <SearchIcon
                      className="w-4 h-4 text-indigo-500"
                    />
                  )}
                  {tier === 'featured' && (
                    <StarIcon
                      className="w-4 h-4 text-yellow-500"
                    />
                  )}
                  {tier === 'listed' && (
                    <TrendingUpIcon
                      className="w-4 h-4 text-indigo-500"
                    />
                  )}
                  <span className="text-left">
                    {prompt.highlights.map((segment, i) => (
                      <span
                        key={i}
                        className={segment.highlighted ? 'font-bold text-indigo-500' : ''}
                      >
                        {segment.text}
                      </span>
                    ))}
                  </span>
                </div>
              )
            )
          })}
        </div>
        <div className="block w-full h-4" />
        <div
          className={`
            w-full h-full absolute top-0 left-0
            bg-gray-50/80
          `}
        />
        <div className="w-full h-full absolute top-0 left-0 flex flex-row items-center justify-center gap-2">
          <button
            onClick={() => setOpen(true)}
            className={`
              flex flex-row items-center justify-center gap-2
              bg-white py-3 pl-4 pr-8 rounded-md gap-3
              border-2 border-indigo-500 text-indigo-500
              shadow-lg shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/40
            `}
          >
            <SearchIcon className="w-8 h-8" />
            <div>
              <span className="block text-left font-semibold text-lg">Select a Prompt</span>
              <span className="text-left text-md block opacity-80">See how your brand ranks</span>
            </div>
          </button>
          <PromptSelectorDialog
            open={open}
            onClose={(didChose) => {
              setOpen(false)
              if (!didChose) return
              jumpToSection('prompt-results', 500)
            }}
          />
        </div>
      </div>
    </>
  )
}