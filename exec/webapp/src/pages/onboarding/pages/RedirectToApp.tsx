import { styled } from '@chatrank/styled'
import { Button, Heading } from '@chatrank/ui-kit'
import { useBrandAndOrganization } from '@/services/session/useSession'
import { useEffect, useRef, useState } from 'react'
import { useMixpanel } from '@/infra/tracking-analytics'
import { useSaveTopics } from '../state/useOnboardingState'

const Container = styled.div('w-full h-screen flex flex-col pb-12 items-center justify-center')


export const RedirectToApp = () => {
  const mixpanel = useMixpanel()
  const [canLaunch, setCanLaunch] = useState(false)
  const saveTopics = useSaveTopics('today')
  const { brand } = useBrandAndOrganization()
  const didRunDataFill = useRef(false)
  useEffect(() => {
    if (!didRunDataFill.current) {
      mixpanel.track('OnboardingComplete', {})
      didRunDataFill.current = true
      saveTopics().then(() => {
        setCanLaunch(true)
      })
    }
  }, [brand.id, saveTopics, mixpanel])
  return (
    <Container>
      <Heading className="text-3xl mb-4">Welcome!</Heading>
      <img src="https://chatrank.ai/img/boost-flip.png" className="size-42 mb-8" />
      <Button.Anchor href={`/b/${brand.id}`} size="lg" disabled={!canLaunch}>Launch Chatrank</Button.Anchor>
    </Container>
  )
}
  