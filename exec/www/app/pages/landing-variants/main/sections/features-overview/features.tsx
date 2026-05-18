import {
  GraphUp,
  PageEdit,
  Community,
  Scanning,
  UserPlus,
  SendDollars,
  StatsReport,
} from 'iconoir-react'

export type FeatureColor = 'orange' | 'blue' | 'green' | 'yellow'

type Feature = {
  link: string
  color: FeatureColor
  icon: React.ComponentType<{ className?: string }>
  iconClass?: string
  title: string
  description: string
}

export const brandFeatures = [
  {
    icon: GraphUp,
    color: 'yellow',
    link: '#feature-tracking',
    title: 'Monitoring',
    description: 'Track and improve your brand’s visibility in AI tools.',
  },
  {
    icon: PageEdit,
    color: 'blue',
    link: '#feature-content-recommendations',
    title: 'Content Recommendations',
    description: 'Get actionable content recommendations optimized for your brand.',
  },
  {
    icon: Community,
    color: 'green',
    link: '/solutions/brands#feature-brands-usage-analytics',
    title: 'Usage Analytics',
    description: 'Measure your growth to optimize your direct traffic from AI tools.',
  },
  // {
  //   icon: Scanning,
  //   color: 'orange',
  //   iconClass: 'rotate-90',
  //   link: '#site-optimization',
  //   title: 'Site Optimization',
  //   description: 'Optimize your site for AI search and agents while protecting your IP.',
  // },
] satisfies Feature[]

const agencyPath = `/solutions/agencies`
const agencyFeatures = [
  {
    icon: UserPlus,
    color: 'orange',
    link: `${agencyPath}#feature-agency-client-management`,
    title: 'Client Management',
    description: 'Seamlessly manage multiple client Brands.',
  },
  {
    icon: StatsReport,
    color: 'green',
    link: `${agencyPath}#feature-agency-sales-enablement`,
    title: 'Built-in Sales Enablement',
    description: 'Engaging reports to help you close more deals.',
  },
  {
    icon: SendDollars,
    color: 'blue',
    link: `${agencyPath}#feature-agency-fair-pricing`,
    title: 'Fair Pricing',
    description: 'Choose a plan that fits your needs.',
  },
] satisfies Feature[]

type FeatureSet = {
  title: string
  link: string
  features: Feature[]
}

export const featureSets: FeatureSet[] = [
  {
    title: 'For Brands',
    link: '/solutions/brands',
    features: brandFeatures
  },
  {
    title: 'For Agencies',
    link: agencyPath,
    features: agencyFeatures
  }
]