import type { SelectablePlan } from './plans'
export const marketingFeatures = {
  core: {
    title: 'Core',
    features: [
      'Unlimited users',
      'Track up to 5 topics',
      'Weekly Data Updates',
      'ChatGPT and Google Overviews tracking',
      'Email Support'
    ]
  },
  plus: {
    title: 'Plus',
    features: [
      'Unlimited users',
      'Everything in Core',
      'Track up to 20 topics',
      'Dedicated Slack Channel'
    ]
  },
  pro: {
    title: 'Pro',
    features: [
      'Unlimited users',
      'Everything in Plus',
      'Daily data updates',
      '100 Topics'
    ]
  }
} satisfies Record<SelectablePlan, { title: string; features: string[]; }>
