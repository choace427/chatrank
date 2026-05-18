import { Circle, Check } from 'iconoir-react'
import { useState, useEffect } from 'react'

import { styled } from '@chatrank/styled'
import { Dialog, Button } from '@chatrank/ui-kit'
import { useOnboardingState, useInitializeOnboardingState, useStepIndex } from './state/useOnboardingState'
import { WelcomeDomain } from './pages/WelcomeDomain'
import { TopicSelector } from './pages/topic-selector/TopicSelector'
import { RedirectToApp } from './pages/RedirectToApp'
import { BrandRefinement } from './pages/BrandRefinement'
import { PaymentMethod } from './pages/payment-method/PaymentMethod'

type StepState = 'complete' | 'incomplete' | 'current' | 'pending'

const Container = styled.div('w-full gap-24 h-full overflow-y-auto')

const StepProgressContainer = styled.div('min-h-18 relative')
const StepsProgressContainer = styled.div('fixed left-0 top-42 w-62')
const StepsProgressStep = styled.div('flex flex-row items-start relative gap-3')
const makeStepsProgressStepDot = (cmp: typeof Circle, state: StepState) => styled(cmp)({
  'relative rounded-full flex items-center justify-center': true,
  'text-green-50 bg-green-600 size-5': state === 'complete',
  'text-blue-50 size-7': state === 'current',
  'text-blue-50 animate-pulse size-7': state === 'pending',
})
const StepsProgressStepLabel = styled.div<{ state: StepState }>((props) => ({
  'text-sm font-medium opacity-80': true,
  'text-green-600': props.state === 'complete',
  'text-gray-400': props.state === 'incomplete',
  'text-blue-600': props.state === 'current',
  'text-blue-600 animate-pulse': props.state === 'pending',
}), ['state'])
const StepDotBg = styled.div<{ state: StepState }>((props) => ({
  'rounded-full size-7': true,
  'bg-gray-200': props.state === 'incomplete',
  'bg-green-600': props.state === 'complete',
  'bg-blue-600': props.state === 'current',
  'bg-blue-600 animate-pulse': props.state === 'pending',
}), ['state'])
const StepsProgressWrapper = styled.div('relative size-8 rounded-full flex items-center justify-center')
const StepDescription = styled.p<{ state: StepState }>((props) => ({
  'text-xs opacity-80': true,
  'text-green-600': props.state === 'complete',
  'text-gray-400': props.state === 'incomplete',
  'text-blue-600': props.state === 'current',
  'text-blue-600 animate-pulse': props.state === 'pending',
}), ['state'])
const StepLine = styled.div('absolute left-3.5 top-5.5 w-px h-9 shrink-0 bg-gray-400 mt-3')
const StepCardWrapper = styled.div('pl-72 pr-42 w-full')
const StepTextContainer = styled.div('space-y-0.5 mt-0.5')

const StepDotComplete = makeStepsProgressStepDot(Check, 'complete')
const StepDotCurrent = makeStepsProgressStepDot(Circle, 'current')
const StepDotPending = makeStepsProgressStepDot(Circle, 'pending')
const StepDotIncompleteText = styled.div('absolute top-0 left-0 w-full h-full flex items-center justify-center text-xs')

const StepDot = (props: { state: StepState, index: number }) => {
  const el = {
    complete: <StepDotComplete strokeWidth={2} />,
    incomplete: <StepDotIncompleteText>{props.index + 1}</StepDotIncompleteText>,
    current: <StepDotCurrent />,
    pending: <StepDotPending />,
  }[props.state]

  return (
    <StepsProgressWrapper>
      <StepDotBg state={props.state} />
      <StepDotIncompleteText>{el}</StepDotIncompleteText>
    </StepsProgressWrapper>
  )
}

const stepToState = (currentStepIdx: number, isPending: boolean, idx: number): StepState => {
  if (currentStepIdx === idx) {
    return isPending ? 'pending' : 'current'
  }
  return currentStepIdx < idx ? 'incomplete' : 'complete'
}

type GettingStartedProps = {
  forceOpen?: boolean
}

export const GettingStarted = ({ forceOpen }: GettingStartedProps) => {
  const onboardingState = useOnboardingState()
  useInitializeOnboardingState()
  const stepIdx = useStepIndex()
  const [open, setOpen] = useState(false)
  const selectedStep = onboardingState.steps[stepIdx]

  useEffect(() => {
    if (forceOpen) {
      setOpen(true)
    }
  }, [forceOpen])

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        if (forceOpen) {
          return
        }
        setOpen(open)
      }}
    >
      <Dialog.Trigger asChild>
        <Button size="xs">Setup Brand</Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content className="max-w-6xl">
          <Dialog.Title className="sr-only">Getting Started</Dialog.Title>
          <Dialog.Description className="sr-only">Set up your new brand. Follow the steps to ensure ChatRank understand your brand.</Dialog.Description>
          <Container>
            <StepsProgressContainer className="pl-12">
              {onboardingState.steps.map((item, index) => {
                const state = stepToState(stepIdx, onboardingState.isStepPending, index)
                const isLast = index === onboardingState.steps.length - 1
                return (
                  <StepProgressContainer key={item.id}>
                    {!isLast && <StepLine />}
                    <StepsProgressStep>
                      <StepDot state={state} index={index} />
                      <StepTextContainer>
                        <StepsProgressStepLabel state={state}>{item.label}</StepsProgressStepLabel>
                        <StepDescription state={state}>{item.description}</StepDescription>
                      </StepTextContainer>
                    </StepsProgressStep>
                  </StepProgressContainer>
                )
              })}
            </StepsProgressContainer>
            <StepCardWrapper className="pr-12">
              {selectedStep.id === 'domain' && (
                <WelcomeDomain />
              )}
              {selectedStep.id === 'brand-details' && (
                <BrandRefinement />
              )}
              {selectedStep.id === 'topics' && (
                <TopicSelector />
              )}
              {selectedStep.id === 'payment' && (
                <PaymentMethod />
              )}
              {selectedStep.id === 'launch' && (
                <RedirectToApp />
              )}
            </StepCardWrapper>
          </Container>

          {!forceOpen && <Dialog.Close />}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  )
}
