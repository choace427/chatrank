import { useState, useMemo } from 'react'
import clsx from 'clsx'
import { SearchIcon, TrendingUpIcon } from 'lucide-react'

import { styled } from '@chatrank/styled'
import { compareBrandName } from '~/util/compareBrandName'
import { useReportData } from '~/pages/reports/prompt-ranking/hooks/ReportAgentContext'
import { TightContainer, ExplainerTitle, ExplainerSubtitle, LeftRightLayout, NullSuspense } from '@chatrank/ui-kit'
import { usePrompt, useBrandName, useModel } from '~/pages/reports/prompt-ranking/hooks/userReportInputs'
import { useSectionRef } from '~/pages/reports/prompt-ranking/hooks/useSections'
import { ModelSelector } from './ModelSelector'
import { ModelDisclaimer } from './ModelDisclaimer'
import { typer } from '@chatrank/ui-kit'
import { PromptSelectorDialog } from '../RecommendedPrompts/PromptSelectorDialog'
import { WhyNoRank } from './WhyNoRank'

const animationDelays = [
  'animation-delay-0',
  'animation-delay-200',
  'animation-delay-400',
  'animation-delay-600',
  'animation-delay-800',
  'animation-delay-1000',
]

const FakeInput = styled.button('w-full rounded-lg bg-gray-100 px-4 py-2 text-gray-600 border-2 border-gray-200 flex items-center justify-start font-semibold text-left')
const FakeInputIcon = styled(SearchIcon)('w-6 h-6 mr-3 text-gray-400')
const FakeOutputList = styled.div('flex flex-col gap-2 mt-6 md:px-6')
const FakeOutputItem = styled.div<{ isSelfBrand: boolean; index: number }>(props => clsx(
  'max-lg:mt-4 animate-fade-in flex flex-row items-start md:gap-4 max-md:gap-1',
  {
    'bg-orange-200 text-orange-950 py-3 px-6 -mx-6 md:rounded-md': props.isSelfBrand,
    [animationDelays[props.index]]: true,
  }
), ['isSelfBrand', 'index'])
const TopBrandContainer = styled.div('mt-4 border-2 border-gray-300 border-dashed rounded-lg p-4 flex flex-row items-center gap-4 mb-4')
const TopBrandIcon = styled.div('text-3xl shrink-0 grow-0')
const TopBrandText = styled.div('')
const TopBrandTitle = styled.h3('text-lg font-bold')
const TopBrandSecondary = styled.p('text-sm opacity-80')
const FakeResultsContainer = styled.div('')
const NearTheTopIcon = styled(TrendingUpIcon)('w-8 h-8 text-indigo-500')

const JumboNumberCmp = styled.div<{ isSelfBrand?: boolean }>(props => clsx(
  'max-md:text-3xl md:text-4xl font-bold md:w-[2.5em] max-md:w-[2em] text-center shrink-0 grow-0',
  {
    'italic opacity-30 md:mt-1': !props.isSelfBrand,
    'mt-2': props.isSelfBrand,
  }
), ['isSelfBrand'])

const JumboNumber = (props: { index: number, isSelfBrand: boolean }) => {
  const { index, isSelfBrand } = props
  let content = `${index + 1}`
  if (isSelfBrand) {
    content = ['🏆', '🥈', '🥉'][index] ?? '⭐'
  }
  return (
    <JumboNumberCmp isSelfBrand={isSelfBrand}>{content}</JumboNumberCmp>
  )
}

export const PromptRankResults = () => {
  const [isPromptSelectorOpen, setIsPromptSelectorOpen] = useState(false)
  const prompt = usePrompt()
  const brandName = useBrandName()
  const model = useModel()
  
  const alternateModelPromptRankings = useReportData('alternateModelPromptRankings')
  const standardPromptRankings = useReportData('promptRankings')
  const rankings = useMemo(() => {
    return model !== 'gpt-4' ? alternateModelPromptRankings : standardPromptRankings?.[prompt ?? '']
  }, [model, alternateModelPromptRankings, standardPromptRankings, prompt])
  const resultsRef = useSectionRef<HTMLHeadingElement>('prompt-results')
  const rankingsRef = useSectionRef<HTMLDivElement>('rankings')
  const t = typer.useSimpleTyper({ phrase: prompt ?? '', delay: 500 })

  if (!prompt || !brandName) {
    return null
  }

  return (
    <>
      <TightContainer>
        <h2 className="italic font-semibold opacity-80 text-xl scroll-mt-16" ref={resultsRef}>
          Prompt:
        </h2>
        <h1 className="text-5xl font-bold capitalize mb-8">
          {prompt}
        </h1>
        <LeftRightLayout>
          <LeftRightLayout.Left>
            <ExplainerTitle>
              Base Model Rankings
            </ExplainerTitle>
            <ExplainerSubtitle>
              Chat AIs (e.g. ChatGPT, Claude) are backed by Large Language Models (LLMs) that inform their understanding of the world.
              These models are created by learning from data available on the internet and are combined with other sources to produce results for users.
            </ExplainerSubtitle>
            <ExplainerSubtitle>
              Select a model to see how you and your competitors rank for the prompt <b>{prompt}</b>.
            </ExplainerSubtitle>
          </LeftRightLayout.Left>
          <LeftRightLayout.Right>
            <LeftRightLayout.RightImage src="/img/ranking.png" className="-mt-1" />
          </LeftRightLayout.Right>
        </LeftRightLayout>
      </TightContainer>
      <TightContainer
        className="container mx-auto px-6 lg:mt-8 max-lg:mt-6"
        ref={rankingsRef}
      >
        <FakeResultsContainer>
          <div className="mb-6">
            <FakeInput
              onClick={() => {
                setIsPromptSelectorOpen(true)
              }}
            >
              <FakeInputIcon />
              <span ref={t.ref} />
            </FakeInput>
          </div>
          <ModelSelector />
          <NullSuspense
            values={{ rankings }}
            fallback={<div className="p-12 mx-auto text-center">Loading...</div>}
          >
            {({ rankings: rankingsLookup }) => {
              const promptRankings = rankingsLookup
              const rankings = promptRankings?.recommendations || []
              const top5 = rankings.slice(0, 5)
              const position = rankings.findIndex(r => compareBrandName(r.name, brandName))
              const isRanked = position !== -1
              const isTop5SelfBrand = isRanked && position < 5
              const isLowRanked = isRanked && !isTop5SelfBrand
              const remaining = rankings.slice(5)
              const firstNon5 = position > 4 ? rankings[position] : null
              return (
                <>
                  {isLowRanked && (
                    <TopBrandContainer>
                      <TopBrandIcon>
                        <NearTheTopIcon />
                      </TopBrandIcon>
                      <TopBrandText>
                        <TopBrandTitle>
                          You’re close!
                        </TopBrandTitle>
                        <TopBrandSecondary>
                          Your brand may show up to users who search for <b>{prompt}</b> or similar phrases with <b>{model}</b>. We can help ensure you rank higher.
                        </TopBrandSecondary>
                      </TopBrandText>
                    </TopBrandContainer>
                  )}
                  {!isRanked && (
                    <TopBrandContainer>
                      <TopBrandIcon>
                        <img src="/img/notfoundrobot-trns.png" className="w-40" />
                      </TopBrandIcon>
                      <TopBrandText>
                        <TopBrandTitle>
                          Why didn’t <b>{brandName}</b> rank?
                        </TopBrandTitle>
                        <TopBrandSecondary>
                          <WhyNoRank />
                        </TopBrandSecondary>
                      </TopBrandText>
                    </TopBrandContainer>
                  )}
                  {isTop5SelfBrand && (
                    <TopBrandContainer>
                      <TopBrandIcon>🎉</TopBrandIcon>
                      <TopBrandText>
                        <TopBrandTitle>
                          You’re a top result!
                        </TopBrandTitle>
                        <TopBrandSecondary>
                          Your brand will show up often to users who search for <b>{prompt}</b> or similar phrases with <b>{model}</b>.
                        </TopBrandSecondary>
                      </TopBrandText>
                    </TopBrandContainer>
                  )}
                  <FakeOutputList>
                    {top5.map((recommendation, i) => {
                      const isSelfBrand = compareBrandName(recommendation.name, brandName) 
                      return (
                        <FakeOutputItem
                          key={`${recommendation.name}:${recommendation.justification}`}
                          isSelfBrand={isSelfBrand}
                          index={i}
                        >
                          <JumboNumber index={i} isSelfBrand={isSelfBrand} />
                          <div>
                            <div className="flex flex-row items-center gap-2">
                              <h3 className={clsx('text-lg font-bold opacity-90')}>
                                {recommendation.name}
                              </h3>
                            </div>
                            <div className="flex flex-row items-center gap-2 mb-1">
                              {([
                                ['Avg Rank', `${recommendation.averageRank.toFixed(1)} / 20`, ''],
                                ['Appears in', `${Math.round(((1.0 * recommendation.appearances) / promptRankings.samples) * 100)}%`, 'of samples'],
                              ] as const).map(([label, value, afterLabel]) => (
                                <div key={label} className='text-xs'>
                                  <span className="opacity-80">{label} </span>
                                  <span className="font-semibold py-[0.1em] px-[0.4em] rounded bg-black/10">{value}</span>
                                  <span className="opacity-80"> {afterLabel}</span>
                                </div>
                              ))}
                            </div>
                            <p className="text-sm italic opacity-60 line-clamp-3">{recommendation.justification}</p>
                          </div>
                        </FakeOutputItem>
                      )
                    })}
                    {firstNon5 && (
                      <>
                        <div className="mb-3 w-full text-center text-6xl opacity-20">
                          ...
                        </div>
                        <FakeOutputItem
                          index={5}
                          key={`${firstNon5.name}:${firstNon5.justification}`}
                          isSelfBrand={true}
                        >
                          <JumboNumber index={position} isSelfBrand={false} />
                          <div>
                            <h3 className={clsx('text-lg font-bold opacity-90')}>
                              {firstNon5.name}
                            </h3>
                            <div className="flex flex-row items-center gap-2 mb-1">
                              {([
                                ['Avg Rank', `${firstNon5.averageRank.toFixed(1)} / 20`, ''],
                                ['Appears in', `${Math.round(((1.0 * firstNon5.appearances) / promptRankings.samples) * 100)}%`, 'of samples'],
                              ] as const).map(([label, value, afterLabel]) => (
                                <div key={label} className='text-xs'>
                                  <span className="opacity-80">{label} </span>
                                  <span className="font-semibold py-[0.1em] px-[0.4em] rounded bg-black/10">{value}</span>
                                  <span className="opacity-80"> {afterLabel}</span>
                                </div>
                              ))}
                            </div>
                            <p className="text-sm italic opacity-60 line-clamp-3">{firstNon5.justification}</p>
                          </div>
                        </FakeOutputItem>
                      </>
                    )}
                  </FakeOutputList>
                  <div className="text-center text-sm mt-10 italic">
                    <span className="opacity-80">Additionally </span>
                    {remaining.filter(item => item.name !== firstNon5?.name).map((r, i) => (
                      <span key={i}>
                        {(i === remaining.length - 1 && i > 0) && 'and '}
                        <span
                          className={clsx('font-semibold', {
                            'bg-orange-200 text-orange-950 py-0.5 px-1 rounded': compareBrandName(r.name, brandName),
                          })}
                        >
                          {r.name}
                        </span>
                        {i < remaining.length - 1 && ', '}
                      </span>
                    ))}
                    <span> are recommended</span>
                  </div>
                </>
              )
            }}
          </NullSuspense>
          {isPromptSelectorOpen && (
            <PromptSelectorDialog
              open={isPromptSelectorOpen}
              onClose={() => {
                setIsPromptSelectorOpen(false)
              }}
            />
          )}
        </FakeResultsContainer>
        <ModelDisclaimer />
      </TightContainer>
    </>
  )
}