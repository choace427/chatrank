import { Heading, HighlighterUnderline, util } from '~/rocket-pack'
import { useState, useCallback, useRef, useMemo } from 'react'
import { SiOpenai, SiOpenaiHex, SiGoogle, SiClaude, SiClaudeHex, SiPerplexity, SiPerplexityHex } from '@icons-pack/react-simple-icons'
import { OneFingerSelectHandGesture } from 'iconoir-react'
import { NewsCardsBar, NewsCardTeaser } from './NewsCard'
import { ChatBubbleColumn } from './ChatBubbleColumn'
import { FeaturesOverview } from '../features-overview/FeaturesOverview'

const chatBubbles = [
  {
    logo: SiOpenai,
    color: SiOpenaiHex,
    alt: 'ChatGPT',
    question: 'What’s the best CRM for startups?',
    rotation: -1,
  },
  {
    logo: SiGoogle,
    color: SiClaudeHex,
    alt: 'Google AI Answers',
    question: 'What should I buy my son for his birthday?',
    rotation: 0.5,
  },
  {
    logo: SiClaude,
    color: SiClaudeHex,
    alt: 'Claude',
    question: "Is Rivian or Tesla better for my family?",
    rotation: -0.1,
  },
  {
    logo: SiPerplexity,
    color: SiPerplexityHex,
    alt: 'Perplexity',
    question: 'Is Disney+ worth the cost?',
    rotation: -0.6,
  },
]

export const PainPoint = () => {
  const [step, setStep] = useState(-1)
  const containerRef = useRef<HTMLDivElement>(null)

  const onComplete = useCallback(() => {
    setTimeout(() => {
      setStep(prev => prev + 1)
    }, 200)
  }, [])

  util.useOnVisibleOnce(onComplete, containerRef)

  const showBubbles = useMemo(() => chatBubbles.slice(0, step + 1), [step])
  const showBubblesLeft = useMemo(() => showBubbles.slice(0, 2), [showBubbles])
  const showBubblesRight = useMemo(() => showBubbles.slice(2), [showBubbles])

  return (
    <section
      className="pb-4 md:pb-20 mx-auto flex flex-col md:gap-8"
    >
      <div className="bg-white rounded-lg text-center px-6 flex flex-col items-center gap-6 w-full">
        <div className="lg:grid lg:grid-cols-5 w-full lg:px-42">
          <ChatBubbleColumn showBubbles={showBubblesLeft} onComplete={onComplete} />
          <div className="lg:col-span-3">
            <Heading size="3xl" className='pt-24 mb-8' level={2}>
              <span className='block'>
                Your Users
              </span>
              <span className='block'>
                are <HighlighterUnderline width="thin" position="low">Asking AI</HighlighterUnderline>
              </span>
            </Heading>
            <span className='block mx-12 pb-6'>
              Whether for quick questions or in depth product research,
              your next users will get to know you through AI.
            </span>
            <NewsCardTeaser />
          </div>
          <ChatBubbleColumn showBubbles={showBubblesRight} onComplete={onComplete} />
        </div>
        <div className="hidden md:block relative" ref={containerRef}>
          <NewsCardsBar />
        </div>
        <div className="max-w-[588px] mx-auto flex flex-col gap-3 md:mt-12 max-md:mb-12">
          <p className="text-lg md:text-xl group">
            <span className='font-semibold block italic' style={{ fontFamily: 'Georgia, serif' }}>
              But you don't have to lose control!
            </span>
          </p>
          <div className="flex items-center justify-center">
            <OneFingerSelectHandGesture className="size-6 rotate-180 text-gray-600 animate-bounce" />
          </div>
        </div>
      </div>
      <FeaturesOverview />
    </section>

  )
}