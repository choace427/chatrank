import { styled } from '@chatrank/styled'
import { Heading } from '@chatrank/ui-kit'
import { useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { useClientConfig, useBrandAndOrganization } from '~/services/session/useSession'
import { PlansLarge } from '../plans/PlansLarge'
import { useTrpc } from '~/infra/trpc'
import { CheckCircleSolid } from 'iconoir-react'
import { useOnboardingState, useRecommendedPlan } from '../../state/useOnboardingState'

const Container = styled.form('w-full min-h-full pt-24 mb-24 flex flex-col items-start gap-1')
const SuccessContainer = styled.div('w-full mt-62 flex flex-col items-center justify-center')

type UpgradeMentionProps = {
  requirement: string
}
const UpgradeMention = ({ requirement }: UpgradeMentionProps) => {
  const onboardingState = useOnboardingState()
  return (
    <>
      {`${onboardingState.selectedTopics.length} topics requires the ${requirement} plan. `}
      <button
        className="text-blue-500 hover:underline cursor-pointer"
        onClick={() => {
          onboardingState.setStepId('topics')
        }}
      >
        Edit topics
      </button>
    </>
  )
}

export const PaymentMethod = () => {
  const trpc = useTrpc()
  const onboardingState = useOnboardingState()
  const [searchParams] = useSearchParams()
  const runDataFill = trpc.brands.runDataFill.useMutation()
  const recommendedPlan = useRecommendedPlan()
  const loadMeta = useMemo(() => {
    const status = searchParams.get('status')
    if (!status) {
      return {
        didDoCheckoutLoad: false,
      }
    }
    return {
      didDoCheckoutLoad: true,
      status,
    }
  }, [searchParams])
  const clientConfig = useClientConfig()
  const { organizationId } = useBrandAndOrganization()
  const redirectUrl = useMemo(() => {
    const url = new URL(window.location.href)
    url.searchParams.set('stepId', 'payment')
    url.searchParams.set('status', 'success')
    return url.href
  }, [])

  useEffect(() => {
    let timeout: NodeJS.Timeout
    if (loadMeta.didDoCheckoutLoad) {
      timeout = setTimeout(() => {
        onboardingState.goToNextStep()
      }, 1000)
    }
    return () => {
      clearTimeout(timeout)
    }
  }, [loadMeta, onboardingState, organizationId, runDataFill])

  if (loadMeta.didDoCheckoutLoad) {
    return (
      <SuccessContainer>
        <CheckCircleSolid className='w-12 h-12 text-green-500 mb-2' />
        <Heading className='mb-2 text-green-500'>Payment successful</Heading>
      </SuccessContainer>
    )
  }

  return (
    <Container>
      <Heading className='mb-8'>Select your plan</Heading>
      <PlansLarge
        disabledTiers={{
          core: {},
          plus: {
            core: <UpgradeMention requirement="plus or pro" />
          },
          pro: {
            core: <UpgradeMention requirement="pro" />,
            plus: <UpgradeMention requirement="pro" />
          },
        }[recommendedPlan]}
        onSelectPlan={async (plan) => {
          onboardingState.setPlan(plan)
          const url = `${clientConfig.WWWUrl}/api/billing/stripe/checkout`
          const params = new URLSearchParams()
          params.set('successUrl', redirectUrl)
          params.set('organizationId', organizationId)
          params.set('plan', plan)
          window.location.href = `${url}?${params.toString()}`
        }}
      />
    </Container>
  )
}
  