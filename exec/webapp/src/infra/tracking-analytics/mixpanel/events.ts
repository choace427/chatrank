export type Event = {
  CompleteOnboardingStep: {
    stepId: string
  },
  OnboardingComplete: object,
  TopicToggleSelection: {
    topicId: string
    selected: boolean
  },
}
