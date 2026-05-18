import { useState } from 'react'
import { styled } from '@chatrank/styled'
import { Animation } from '@chatrank/ui-kit'
import { typer } from '@chatrank/ui-kit'

const Container = styled.div<{ isRunning: boolean }>(({ isRunning }) => ({
  'flex items-center gap-2': true,
  'animate-pulse': isRunning
}))

export type ScanningArticlesStepProps = {
  onComplete: () => void
}


export const ScanningArticlesStep = (props: ScanningArticlesStepProps) => {
  const { onComplete } = props
  const [isTyping, setIsTyping] = useState(true)
  const t = typer.useSimpleTyper({
    phrase: 'Scanning top articles...',
    delay: 100,
    onComplete: () => {
      setTimeout(() => {
        setIsTyping(false)
        onComplete()
      }, 1000)
    }
  })

  return (
    <div>
      <Container isRunning={isTyping}>
        <Animation.AiBlob className="size-8" playing={isTyping} />
        <span className="block text-sm" ref={t.ref} />
      </Container>
    </div>
  )
}
