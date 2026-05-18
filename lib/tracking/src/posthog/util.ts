import posthog from 'posthog-js'

export const isFeatureEnabled = posthog.isFeatureEnabled ?? (() => false)
