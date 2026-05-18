import { useMemo, useCallback, useEffect } from 'react'
import { create } from 'zustand'
import { z } from 'zod'
import { useSearchParams } from 'react-router'
import { plans, SelectablePlan, capabilities } from '@chatrank/pricing'
import { useOnce } from '~/util/useOnce'
import { useBrandAndOrganization } from '~/services/session/useSession'
import { useMixpanel } from '~/infra/tracking-analytics'
import { useTrpc } from '~/infra/trpc'

const makeSteps = (hidePayment: boolean) => [
  { id: 'domain', label: 'Website', description: 'We’ll read your website to understand your brand' },
  { id: 'brand-details', label: 'Brand Details', description: 'Refine ChatRank’s understanding of your brand' },
  { id: 'topics', label: 'Topics', description: 'Select the initial topics and prompts to track' },
  ...(hidePayment ? [] : [{ id: 'payment', label: 'Plan', description: 'Choose your Plan and Setup your payment method' }]),
  { id: 'launch', label: '🚀', description: 'Launch ChatRank and get your brand ranked by AI' },
]

const Topic = z.object({
  topic: z.string(),
  justification: z.string(),
  prompts: z.array(z.object({
    prompt: z.string(),
    justification: z.string(),
  })),
})

export type Topic = z.infer<typeof Topic>

const OnboardingState = z.object({
  hidePayment: z.boolean().default(false),
  steps: z.array(z.object({
    id: z.string(),
    label: z.string(),
    description: z.string(),
  })).default(makeSteps(false)),
  stepId: z.string().default('domain'),
  isStepPending: z.boolean().default(false),
  plan: z.enum(plans).nullable().optional(),
  availableTopics: z.array(Topic).default([]),
  selectedTopics: z.array(z.string()).default([]),
})

export type OnboardingState = z.infer<typeof OnboardingState>

type OnboardingStateActions = {
  setStepId: (stepId: string) => void
  setIsStepPending: (isStepPending: boolean) => void
  setPlan: (plan: SelectablePlan) => void
  setAvailableTopics: (availableTopics: Topic[]) => void
  setSelectedTopics: (selectedTopics: string[]) => void
  setHidePayment: (hidePayment: boolean) => void
  initialize: (options: Partial<OnboardingState>) => void
  goToNextStep: () => void
  setStepPending: () => void
  selectAllTopics: () => void
  deselectAllTopics: () => void
  toggleTopicSelection: (topic: string) => void
  updateTopic: (oldTopic: Topic, newTopic: Topic) => void,
}

const useOnboardingStateInner = create<OnboardingState & OnboardingStateActions>()((set, get) => ({
  hidePayment: false,
  steps: makeSteps(false),
  stepId: 'domain',
  isStepPending: false,
  plan: 'core',
  availableTopics: [],
  selectedTopics: [],
  setStepId: (stepId: string) => set({ stepId }),
  setIsStepPending: (isStepPending: boolean) => set({ isStepPending }),
  setPlan: (plan: SelectablePlan) => set({ plan }),
  setAvailableTopics: (availableTopics: Topic[]) => set({ availableTopics, selectedTopics: availableTopics.map((topic) => topic.topic) }),
  setSelectedTopics: (selectedTopics: string[]) => set({ selectedTopics }),
  setHidePayment: (hidePayment: boolean) => set({ hidePayment, steps: makeSteps(hidePayment) }),
  initialize: (init: Partial<OnboardingState>) => {
    set(init)
  },
  goToNextStep: () => {
    const idx = get().steps.findIndex((step) => step.id === get().stepId)
    let nextStepIdx = idx + 1
    const allSteps = get().steps
    if (nextStepIdx >= allSteps.length) {
      nextStepIdx = allSteps.length - 1
    }
    if (nextStepIdx < 0) {
      nextStepIdx = 0
    }
    set({ stepId: allSteps[nextStepIdx].id, isStepPending: false })
  },
  setStepPending: () => set({ isStepPending: true }),
  selectAllTopics: () => {
    const availableTopics = get().availableTopics
    set({ selectedTopics: availableTopics.map((topic) => topic.topic) })
  },
  deselectAllTopics: () => set({ selectedTopics: [] }),
  toggleTopicSelection: (topic: string) => {
    const selectedTopics = get().selectedTopics
    if (selectedTopics.includes(topic)) {
      set({ selectedTopics: selectedTopics.filter((t) => t !== topic) })
    } else {
      set({ selectedTopics: [...selectedTopics, topic] })
    }
  },
  updateTopic: (oldTopic: Topic, newTopic: Topic) => {
    const availableTopics = get().availableTopics
    set({
      availableTopics: availableTopics.map((t) => t.topic === oldTopic.topic ? newTopic : t),
      selectedTopics: get().selectedTopics.map((t) => t === oldTopic.topic ? newTopic.topic : t),
    })
  },
}))

export const useOnboardingState = () => {
  const hook = useOnboardingStateInner()
  const mixpanel = useMixpanel()
  const { goToNextStep: hookGoToNextStep, stepId } = hook
  const goToNextStep = useCallback(() => {
    mixpanel.track('CompleteOnboardingStep', {
      stepId,
    })
    hookGoToNextStep()
  }, [hookGoToNextStep, mixpanel, stepId])
  return useMemo(() => ({
    ...hook,
    goToNextStep,
  }), [hook, goToNextStep])
}

const onboardinLocalStorageKey = (brandId: string) => `localStorage::onboardingState::stash::${brandId}`

export const useInitializeOnboardingState = () => {
  const onboardingState = useOnboardingState()
  const { organization, brandId } = useBrandAndOrganization()
  const [searchParams] = useSearchParams()
  useOnce(() => {
    let init: Partial<OnboardingState> = {}
    try {
      const stash = localStorage.getItem(onboardinLocalStorageKey(brandId))
      if (stash) {
        init = OnboardingState.parse(JSON.parse(stash))
      }
    } catch (e) {
      console.warn('Could not load onboarding state from localStorage', e)
    }
    init.stepId = searchParams.get('stepId') ?? init.stepId ?? 'domain'
    init.hidePayment = organization.isPlanPaymentActive && init.stepId !== 'payment'
    init.steps = makeSteps(init.hidePayment)
    init.plan = organization.plan
    onboardingState.initialize(init)
  })

  useEffect(() => {
    try {
      localStorage.setItem(onboardinLocalStorageKey(brandId), JSON.stringify(OnboardingState.parse(onboardingState)))
    } catch (e) {
      console.error('Failed to save onboarding state', e)
    }
  }, [onboardingState, brandId])
}

export const useStepIndex = () => {
  const onboardingState = useOnboardingState()
  return useMemo(() => {
    return onboardingState.steps.findIndex((step) => step.id === onboardingState.stepId) ?? 0
  }, [onboardingState.stepId, onboardingState.steps])
}

export const useSelectedTopicsSet = () => {
  const onboardingState = useOnboardingState()
  return useMemo(() => new Set(onboardingState.selectedTopics), [onboardingState.selectedTopics])
}

export const useRecommendedPlan = () => {
  const onboardingState = useOnboardingState()
  return useMemo(() => {
    for (const iterPlan of ['core', 'plus', 'pro'] as SelectablePlan[]) {
      if (capabilities.getTopicLimit(iterPlan) >= onboardingState.selectedTopics.length) {
        return iterPlan
      }
    }
    return 'pro'
  }, [onboardingState.selectedTopics])
}

export const useSaveTopics = (dataFill: 'none' | 'today') => {
  const onboardingState = useOnboardingState()
  const { brand } = useBrandAndOrganization()
  const trpc = useTrpc()
  const selectedTopicsSet = useSelectedTopicsSet()
  const createPromptsMutation = trpc.prompts.createPrompts.useMutation()
  const saveTopics = useCallback(async () => {
    const topicsToSave = onboardingState.availableTopics.filter((topic) => selectedTopicsSet.has(topic.topic))
    const promptsToCreate = topicsToSave.flatMap((topic) => topic.prompts.map((prompt) => ({
      source: 'onboarding',
      prompt: prompt.prompt,
      category: topic.topic,
    })))
    await createPromptsMutation.mutateAsync({
      brandId: brand.id,
      prompts: promptsToCreate,
      dataFill,
    })
  }, [onboardingState.availableTopics, selectedTopicsSet, brand, createPromptsMutation, dataFill])
  return saveTopics
}


const LoadTopicsInner = () => {
  const trpc = useTrpc()
  const onboardingState = useOnboardingState()
  const { brand } = useBrandAndOrganization()
  const topicsQuery = trpc.topics.generateOnboardingTopics.useQuery({ brandId: brand.id })

  const { setAvailableTopics } = onboardingState
  useEffect(() => {
    if (topicsQuery.data) {
      setAvailableTopics(topicsQuery.data)      
    }
  }, [topicsQuery.data, setAvailableTopics])

  return null
}

export const LoadTopics = () => {
  const onboardingState = useOnboardingState()
  
  if (onboardingState.availableTopics.length > 0) {
    return null
  }

  return <LoadTopicsInner />
}

