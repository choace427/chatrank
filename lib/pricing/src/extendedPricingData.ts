import type { SelectablePlan } from './plans'

type ExtendedFeatureItem = {
  id: string
  title: string
  description: string
  support: (SelectablePlan | { plan: SelectablePlan, supported: boolean, note: string })[]
}

type ExtendedFeatureGroup = {
  title: string
  features: ExtendedFeatureItem[]
}

export const extendedFeaturesList: ExtendedFeatureGroup[] = [
  {
    title: 'Metrics & Tracking',
    features: [
      {
        id: 'mt-tracking-dashboard',
        title: 'Tracking Dashboard',
        description: 'Access to a summary dashboard with key metrics.',
        support: ['core', 'plus', 'pro']
      },
      {
        id: 'mt-prompt-topic-management',
        title: 'Prompt & Topic Management',
        description: 'Manage your tracking prompts in one place',
        support: ['core', 'plus', 'pro']
      },
      {
        id: 'mt-topics',
        title: 'Topics',
        description: 'Group prompts into topics for easier tracking',
        support: [
          { plan: 'core', supported: true, note: '5 per brand' },
          { plan: 'plus', supported: true, note: '20 per brand' },
          { plan: 'pro', supported: true, note: '100 per brand' }
        ]
      },
      {
        id: 'mt-ai-topic-creator',
        title: 'AI Topic Creator',
        description: 'Generate new topics that align with your goals and user searching behaivor',
        support: ['core', 'plus', 'pro']
      },
      {
        id: 'mt-search-volume-estimates',
        title: 'Search Volume Estimates',
        description: 'Understand real world traffic with our proprietary traffic volume estimation',
        support: ['plus', 'pro']
      },
      {
        id: 'mt-data-updates',
        title: 'Data Updates',
        description: 'weekly',
        support: ['core', 'plus', 'pro']
      },
    ]
  },

  // Usage Analytics
  {
    title: 'Usage Analytics',
    features: [
      {
        id: 'ua-google-analytics-integration',
        title: 'Google Analytics Integration',
        description: 'Integrate with Google Analytics to track user behavior and traffic',
        support: ['plus', 'pro']
      },
    ]
  },

  // Content Generation
  {
    title: 'Content Generation',
    features: [
      {
        id: 'cg-premium-templates',
        title: 'Premium Templates',
        description: 'Use pre-built templates to generate content',
        support: ['plus', 'pro']
      },
      {
        id: 'cg-llm-txt-generation',
        title: 'LLMs.txt Generation',
        description: 'Generate LLMs.txt files for your website',
        support: ['core', 'plus', 'pro']
      },
      {
        id: 'cg-llm-txt-hosting',
        title: 'LLMs.txt Hosting',
        description: 'Host LLMs.txt files for your website',
        support: ['plus', 'pro']
      },
    ]
  },

  // Support
//   Top tier customer support		email support	dedicated slack channel	dedicated slack channel
// Community	Access to ChatRank community events, webinars, etc.	✔️	✔️	✔️
  {
    title: 'Support',
    features: [
      {
        id: 'support-email',
        title: 'Top tier customer support',
        description: 'Email support',
        support: ['core', 'plus', 'pro']
      },
      {
        id: 'support-slack',
        title: 'Dedicated Slack Channel',
        description: 'Receive support from our team in real-time.',
        support: ['plus', 'pro']
      },
      {
        id: 'support-community',
        title: 'Community Events, Webinars, etc.',
        description: 'Connect with and learn from the growing ChatRank community.',
        support: ['core', 'plus', 'pro']
      }
    ]
  }
]
