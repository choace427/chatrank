import { useEffect, useState, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import { promptActionDescriptions } from '@chatrank/prompts'
import { CheckIcon, LoaderCircleIcon } from 'lucide-react'
import { styled } from '@chatrank/styled'
import { typer } from '@chatrank/ui-kit'
import { VideoPlayer } from '~/components/legacy-marketing-site/VideoPlayer'
import { useReportDataAll } from '~/pages/reports/prompt-ranking/hooks/ReportAgentContext'

const loadingSnippet = `
We’re asking multiple AI models to rank your brand as well as competitors,
and finding prompts your users are likely to ask when looking to make a decision.
This might take a few minutes as we find the most likely prompts.
`.trim()

const loadingSnippets = [
  loadingSnippet,
  `ChatRank uses multiple AI models to rank your brand as well as competitors. The models used are the most popular on the market.`,
  `Each prompt is asked multiple times with different inputs to simulate real user interactions.`,
  `AI models are increasingly used to discover and recommend products. Google Answers and ChatGPT are the most popular ways users interact with AI.`,
  `Hang tight as we assess your brand...`,
  `AI models store concepts as "Embeddings" - in this report we’ll show you how your brand compares to various concepts via your ECS score.`,
  `Thanks for sticking around while we load! My human creators are building more advanced reports that will run automatically to monitor your brand. Feel free to reach out to them to find out more!`,
]

const LoaderContainer = styled.div('w-full mt-4')
const LoaderHeading = styled.h2('text-sm font-bold mb-1')
const LoaderRow = styled.div<{ loading: boolean }>((props) => ({
  'flex items-center justify-start gap-1 w-full text-xs mb-1': true,
  'animate-pulse opacity-50': props.loading
}), ['loading'])

const actionKeys = Object.keys(promptActionDescriptions) as (keyof typeof promptActionDescriptions)[]

// 30 entries generated with
// JSON.stringify([...new Array(30)].map((_, i) => (8 + (Math.random() * 6))))
// needs to be static so we don't have drift between client and server
const sizes = [9.304587203152739,13.764733036532165,8.62832416007544,10.964809108372531,11.777515009837202,13.858764195518852,10.164405648085992,8.097292397709365,13.449731367575428,12.230427513446456,9.509650310246728,13.436043079664529,12.657704863154912,8.54269543595527,8.78631277401923,12.079450795369889,13.414186531253446,11.364866811647495,11.36243861141291,13.924918164053363,12.02722943688788,11.342166077882396,10.897880342546765,11.529315273250885,9.726695759077765,10.060710812455557,8.679896363779452,8.938864984210594,11.586570266746907,11.528777232945973]

type PromptsLoadingStateProps = {
  didFinishTyper?: () => void
  renderLoaded?: boolean
}

let lastLoad = -Infinity
const didLoadInLastSecond = () => (Date.now() - lastLoad) < 1_000

export const PromptsLoadingState = (props: PromptsLoadingStateProps) => {
  const { didFinishTyper, renderLoaded } = props
  const didCompleteFirstTyper = useRef(false)
  const [typerIdx, setTyperIdx] = useState(0)
  const [runningTyper, setRunningTyper] = useState(!renderLoaded)
  const t = typer.useSimpleTyper({
    phrase: loadingSnippets[typerIdx],
    delay: 2_000,
    onComplete: () => {
      console.log('done typing')
      
      setTimeout(() => {
        setTyperIdx((idx) => (idx + 1) % loadingSnippets.length)
        if (didCompleteFirstTyper.current) {
          return
        }
        didCompleteFirstTyper.current = true
        didFinishTyper?.()
        setRunningTyper(false)
      }, 1_000)
    }
  })
  const allData = useReportDataAll()

  const [showPopover, setShowPopover] = useState(didLoadInLastSecond())
  useEffect(() => {
    const timeout = setTimeout(() => {
      setShowPopover(true)
    }, 1_000)
    return () => {
      lastLoad = Date.now()
      clearTimeout(timeout)
    }
  }, [])

  const actions = useMemo(() => {
    const mapped = actionKeys.map((actionKey) => ({
      loading: !allData[actionKey],
      title: promptActionDescriptions[actionKey],
      key: actionKey as string,
    }))
    const loaded = mapped.filter((m) => !m.loading)
    let firstLoading = mapped.find((m) => m.loading)
    if (runningTyper && !firstLoading) {
      firstLoading = {
        loading: true,
        title: 'Finalizing Report',
        key: 'finalizing',
      }
    }
    return [
      ...loaded,
      ...(firstLoading ? [firstLoading] : [])
    ]
  }, [allData, runningTyper])

  return createPortal(
    <div className="relative overflow-x-hidden min-h-[400px]">
      <div className="max-lg:mx-[-300px] overflow-x-hidden flex flex-wrap items-center justify-center gap-2">
        {sizes.map((size, idx) => (
          <button
            key={idx}
            className={`
              px-3 py-2 rounded-full bg-gray-100 border-gray-200 cursor-pointer border-2
              inline-flex flex-row items-center justify-start gap-2
              text-sm
            `}
          >
            <span className="h-3" style={{ width: `${size}em`}}> 
            </span>
          </button>
        ))}
      </div>
      {showPopover && (
        <div className="fixed top-0 left-0 flex flex-row items-center justify-center gap-2 text-sm w-screen h-dvh z-100 bg-black/50">
          <div className="bg-white px-10 py-6 rounded-md flex flex-col items-center justify-start gap-4 shadow-lg max-md:w-screen max-md:h-dvh md:max-h-[80vh] w-[30em] max-w-[100vw] overflow-y-scroll">
            <div className='w-full'>
              <VideoPlayer
                className='mt-6'
                videoUrl='https://www.youtube.com/embed/7LtD3V1i9pw?si=G86NgiwsY6BidHsm&autoplay=1'
                placeholderImageUrl='/dplus-screenshot.png'
              />
              <h3 className="text-xs text-center w-full italic opacity-80 mt-1">Learn how ChatRank works while you wait</h3>
            </div>
            <div className='w-full'>
              <h3 className="text-md font-semibold text-left w-full mt-4">Generating Prompts</h3>
              <div className="text-left w-full relative">
                <span className='opacity-0 w-full'>{loadingSnippet}</span>
                <span className='absolute top-0 left-0 w-full opacity-80'>
                  {renderLoaded ? loadingSnippet : <span className='w-full' ref={t.ref} />}
                  <span className="relative inline-flex h-3 w-3 ml-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-sky-500"></span>
                  </span>
                </span>
              </div>
            </div>
            <LoaderContainer>
              <LoaderHeading>Loading Report</LoaderHeading>
              {actions.map((action) => {
                const isLoading = action.loading
                return (
                  <LoaderRow key={action.key} loading={isLoading}>
                    {!isLoading && (
                      <CheckIcon className="w-3 h-3 text-green-800" />
                    )}
                    {isLoading && (
                      <LoaderCircleIcon className="w-3 h-3 text-gray-400 animate-spin" />
                    )}
                    <span>{action.title}</span>
                  </LoaderRow>
                )
              })}
            </LoaderContainer>
          </div>
        </div>
      )}
    </div>,
    document.body
  )
}
