import { Rocket, UserScan, Spark, PlaylistPlus } from 'iconoir-react'

export const focuses = [
  {
    id: 'expand-brand',
    title: 'Expand My Brand',
    description: 'Track prompts in a new space by expanding your Brand',
    icon: Rocket,
    form: [
      {
        id: 'new-brand',
        label: 'What do you want to achieve?',
        kind: 'textarea',
        placeholder: 'E.g. Improve brand visibility',
        toPrompt: (value: string) => {
          return `What the brand wants to achieve: ${value}`
        },
      },
    ],
  },
  {
    id: 'users',
    title: 'Track User Segment',
    description: 'Understand engagement with a user segment by tracking new targeted prompts',
    icon: UserScan,
    form: [
      {
        id: 'audience',
        label: 'What is your target audience?',
        kind: 'textarea',
        placeholder: 'E.g. 18-35 year olds or young parents',
        toPrompt: (value: string) => {
          return `The target audience for the topic: ${value}`
        },
      },
    ]
  },
  // {
  //   id: 'competitors',
  //   title: 'Track Competitors',
  //   description: 'Generate prompts focused on competitors products, services, or capabilities',
  //   icon: Building2Icon,
  //   form: [
  //     {
  //       id: 'competitors',
  //       label: 'List your competitors, either as brands, urls, or keywords',
  //       kind: 'textarea',
  //       placeholder: 'E.g. Apple, Google, Facebook',
  //       toPrompt: (value: string) => {
  //         return `The competitors for the topic: ${value}`
  //       },
  //     },
  //   ]
  // },
  // {
  //   id: 'product',
  //   title: 'Track Product',
  //   description: 'Generate prompts focused on a product or service you offer',
  //   icon: PackageIcon,
  //   form: [
  //     {
  //       id: 'product',
  //       label: 'What products or services do you want to track?',
  //       kind: 'textarea',
  //       placeholder: 'E.g. My new billing service',
  //       toPrompt: (value: string) => {
  //         return `The products or services for the topic: ${value}`
  //       },
  //     },
  //   ]
  // },
  {
    id: 'other',
    title: 'Other',
    description: 'Use AI to generate prompts focused on any topic',
    icon: Spark,
    form: [
      {
        id: 'other',
        label: 'What do you want to track?',
        kind: 'textarea',
        placeholder: 'E.g. I want to track searches for my free tool to create a blog',
        toPrompt: (value: string) => {
          return `The topic: ${value}`
        },
      },
    ]
  },
  {
    id: 'custom',
    title: 'Create from Scratch',
    description: 'Define your own prompts and topic name',
    icon: PlaylistPlus,
    form: [
      {
        id: 'topic',
        label: 'Topic',
        kind: 'input',
        placeholder: 'E.g. I want to track searches for my help pages',
        toPrompt: (value: string) => {
          return `The topic: ${value}`
        },
      },
      {
        id: 'prompts',
        label: 'Prompts',
        kind: 'textarea',
        placeholder: 'E.g. list all prompts on their own lines',
        toPrompt: (value: string) => {
          return `The prompts for the topic: ${value}`
        },
      },
    ]
  }
] as const

export type Focus = typeof focuses[number]
