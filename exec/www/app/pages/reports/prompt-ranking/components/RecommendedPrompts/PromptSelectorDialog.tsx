import clsx from 'clsx'
import { useEffect, useState, useMemo } from 'react'
import { CircleIcon, CircleCheckIcon, StarIcon, TrendingUpIcon } from 'lucide-react'

import { LegacyDialog as Dialog, NullSuspense } from '@chatrank/ui-kit'
import { usePrompt, useBatchSetter } from '~/pages/reports/prompt-ranking/hooks/userReportInputs'
import { useReportData } from '~/pages/reports/prompt-ranking/hooks/ReportAgentContext'
import { useBrandName } from '~/pages/reports/prompt-ranking/hooks/userReportInputs'

import { recommendedPromptsToHighlights } from '../../util/recommendedPromptsToHighlights'
import { getPromptRecommendationTier } from '../../util/getPromptRecommendationTier'

type Highlights = Awaited<ReturnType<typeof recommendedPromptsToHighlights>>

type PromptSelectorDialogProps = {
  open: boolean
  onClose: (didChose: boolean) => void
}

export const PromptSelectorDialog = (props: PromptSelectorDialogProps) => {
  const brandName = useBrandName()
  const promptRankings = useReportData('promptRankings')
  const promptRelevanceScores = useReportData('promptRelevanceScores')
  const recommendedPrompts = useReportData('recommendedPrompts')
  const highlights = useMemo(() => {
    if (promptRankings && promptRelevanceScores && recommendedPrompts) {
      return recommendedPromptsToHighlights(promptRankings, recommendedPrompts, promptRelevanceScores, brandName ?? '')
    }
  }, [promptRankings, recommendedPrompts, promptRelevanceScores, brandName])
  return (
    <NullSuspense fallback={<div />} values={{ highlights }}>
      {({ highlights }) => {
        return (
          <ResolvedPromptSelectorDialog
            open={props.open}
            onClose={props.onClose}
            highlights={highlights}
          />
        )
      }}
    </NullSuspense>
  )
}

type ResolvedPromptSelectorDialogProps = {
  highlights: Highlights
} & PromptSelectorDialogProps

const ResolvedPromptSelectorDialog = (props: ResolvedPromptSelectorDialogProps) => {
  const { open, onClose, highlights } = props
  const prompt = usePrompt()
  const batchSetParams = useBatchSetter()
  const [selected, setSelected] = useState<number | 'custom'>(-1)
  useEffect(() => {
    if (!prompt) {
      setSelected(-1)
    } else {
      const index = highlights.findIndex(h => h.prompt === prompt)
      setSelected(index === -1 ? 'custom' : index)
    }
  }, [prompt, setSelected, highlights])
  const [customPrompt, setCustomPrompt] = useState('')

  return (
    <Dialog
      open={open}
      onClose={() => onClose(false)}
      onSubmit={() => {
        let newPrompt: string | null = null
        if (selected === 'custom') {
          newPrompt = customPrompt
        } else if (selected >= 0) {
          newPrompt = highlights[selected].prompt
        } else {
          return
        }

        batchSetParams({
          prompt: newPrompt,
          model: 'gpt-4',
        })
        onClose(true)
      }}
    >
      <Dialog.Panel noPadding>
        <div className="h-full w-full flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl">Select a Prompt</h2>
          </div>
          <div className="flex-grow flex-shrink overflow-y-auto p-4 bg-gray-50">
            {highlights.map((highlight, i) => {
              const tier = getPromptRecommendationTier(highlight.rank)
              return (
                <label
                  key={highlight.prompt}
                  className={clsx(`
                    px-3 py-2 mb-2 rounded-md hover:bg-indigo-500/10 focus-within:bg-indigo-500/10 cursor-pointer border-2
                    inline-flex flex-row items-center justify-center gap-3
                    w-full bg-white group
                  `, {
                    'border-indigo-500': selected === i,
                    'border-gray-200 hover:border-indigo-500': selected !== i,
                  })}
                >
                  <div>
                    {selected === i && (
                      <CircleCheckIcon className="w-5 h-5 text-indigo-500" />
                    )}
                    {selected !== i && (
                      <CircleIcon className="w-5 h-5 text-gray-200 group-hover:text-indigo-500 group-focus-within:text-indigo-500" />
                    )}
                  </div>
                  <input
                    type="radio"
                    name="prompt"
                    className="peer sr-only"
                    checked={selected === i}
                    onChange={(e) => e.target.checked && setSelected(i)}
                  />
                  <div
                    className={clsx(
                      'flex-grow group-hover:text-indigo-500 group-focus-within:text-indigo-500',
                      { 'text-indigo-500': selected === i }
                    )}
                  >
                    <div className="flex flex-row items-center justify-between gap-2">
                      <h3 className="text-left capitalize flex-shrink flex-grow">
                        {highlight.highlights.map((segment, i) => (
                          <span
                            key={i}
                            className={segment.highlighted ? 'font-bold' : ''}
                          >
                            {segment.text}
                          </span>
                        ))}
                      </h3>
                      {highlight.rank >= 0 && (
                        <div
                          className={`
                            py-1 px-2 rounded-full text-white text-xs flex flex-row items-center justify-center gap-1
                            whitespace-nowrap	
                            ${tier === 'featured' ? 'bg-yellow-500' : 'bg-indigo-500'}
                          `}
                        >
                          {tier === 'featured' && <StarIcon className="w-4 h-4"/>}
                          {tier === 'listed' && <TrendingUpIcon className="w-4 h-4"/>}
                          <span>{tier === 'featured' ? 'Top Result' : 'Close to Top'}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs opacity-80">{highlight.reason}</p>
                  </div>
                </label>
              )
            })}
            <label
              htmlFor="keyword-custom"
              className={clsx(`
                px-3 py-2 mb-2 rounded-md hover:bg-indigo-500/10 focus-within:bg-indigo-500/10 cursor-pointer border-2
                inline-flex flex-row items-center justify-center gap-3
                w-full bg-white group
              `, {
                'border-indigo-500': selected === 'custom',
                'border-gray-200 hover:border-indigo-500': selected !== 'custom',
              })}
            >
              <div>
                  {selected === 'custom' && (
                    <CircleCheckIcon className="w-5 h-5 text-indigo-500"/>
                  )}
                  {selected !== 'custom' && (
                    <CircleIcon className="w-5 h-5 text-gray-200 group-hover:text-indigo-500 group-focus-within:text-indigo-500" />
                  )}
              </div>
              <input
                id="keyword-custom"
                type="radio"
                name="prompt"
                value="keyword-custom"
                className="peer sr-only"
                onChange={(e) => e.target.checked && setSelected('custom')}
                checked={selected === 'custom'}
              />
              <div
                className={clsx(
                  'flex-grow group-hover:text-indigo-500 group-focus-within:text-indigo-500',
                  { 'text-indigo-500': selected === 'custom' }
                )}>
                <label
                  htmlFor="custom-prompt-input"
                  className="opacity-80 font-semibold text-black/80 text-xs block mb-1"
                >
                  Custom Prompt:
                </label>
                <textarea
                  id="custom-prompt-input"
                  className="text-left capitalize bg-transparent resize-none text-black !outline-none !border-none block" placeholder="Enter a prompt"
                  onFocus={() => {
                    setSelected('custom')
                  }}
                  onChange={(e) => {
                    setCustomPrompt(e.target.value)
                  }}
                  value={customPrompt}
                  rows={2}
                />
              </div>
            </label>
          </div>
          <div className="p-4 border-t border-gray-200">
            <button
              className="w-full bg-indigo-500 text-white text-md p-2 rounded-md"
              type="submit"
              disabled={selected === -1}
            >
              See results
            </button>
          </div>
        </div>
      </Dialog.Panel>
    </Dialog>
  )
}