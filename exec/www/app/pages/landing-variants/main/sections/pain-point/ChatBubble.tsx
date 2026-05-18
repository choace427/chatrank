import { styled } from '@chatrank/styled'
import { typer } from '@chatrank/ui-kit'
import type { IconType } from '@icons-pack/react-simple-icons'

const ChatBubbleContainer = styled.div<{ isTop: boolean }>((props) => ({
  'relative max-md:top-16 mb-4 group space-y-2 flex flex-col items-start': true,
  'max-md:opacity-30': !props.isTop,
  'max-md:z-10': props.isTop,
}))
const ChatBubbleWrapper = styled.div('w-full flex items-center justify-start')
  
const ChatBubbleImageContainer = styled.div('bg-white rounded-full p-1 shadow-lg')
const ChatBubbleText = styled.div<{}>((props) => ({
  'bg-orange-500 text-orange-50 rounded-lg rounded-tl-none px-4 py-2': true,
  'text-left text-sm text-gray-900': true,
  'transition-opacity duration-500': true,
}))

export type ChatBubbleData = {
  logo: IconType
  color: string
  alt: string
  question: string
  rotation: number
}

type ChatBubbleProps = {
  bubble: ChatBubbleData
  isTop: boolean
  onComplete?: () => void
}

export const ChatBubble = ({ bubble, isTop, onComplete }: ChatBubbleProps) => {
  const t = typer.useSimpleTyper({
    phrase: bubble.question,
    delay: 10,
    onComplete,
  })
  return (
    <ChatBubbleContainer
      key={bubble.alt}
      isTop={isTop}
      style={{ transform: `rotate(${bubble.rotation}deg)` }}
    >
      <ChatBubbleWrapper>
        <ChatBubbleImageContainer>
          <bubble.logo className="size-4" style={{ color: bubble.color }} />
        </ChatBubbleImageContainer>
      </ChatBubbleWrapper>
      <ChatBubbleText ref={t.ref} />
    </ChatBubbleContainer>
  )
}