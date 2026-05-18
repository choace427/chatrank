import { ChatBubble } from "./ChatBubble"
import type { ChatBubbleData } from "./ChatBubble"

type Props = {
  showBubbles: ChatBubbleData[]
  onComplete: () => void
}
export const ChatBubbleColumn = ({ showBubbles, onComplete }: Props) => {
  return (
    <div className="lg:col-span-1 overflow-hidden max-lg:hidden lg:mt-12">
      <div className="pt-4 flex flex-col items-start justify-start">
        {showBubbles.map((bubble, index) => (
          <ChatBubble
            key={bubble.alt}
            bubble={bubble}
            isTop={index === showBubbles.length - 1}
            onComplete={onComplete}
          />
        ))}
      </div>
    </div>
  )
}