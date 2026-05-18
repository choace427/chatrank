import { z } from 'zod'

type TaxonomyDefinition = {
  name: string
  description: string
  promptDescription?: string
  examples: string[]
}

const ContentPlacementTaxonomyKeys = [
  'homepage',
  'landing_page',
  'product_service_page',
  'content_marketing',
  'resource_center',
  'help_support',
  'legal_compliance',
  'company_brand',
  'account_portal',
  'transactional_pages',
  'microsites_campaign_sites',
  'third_party_platforms',
  'unknown',
] as const

const KnownContentPlacementTaxonomyKeys = ContentPlacementTaxonomyKeys.filter((key) => key !== 'unknown')

const ContentPlacementTaxonomy = {
  homepage: {
    name: 'Homepage',
    description: 'Main page of a website',
    examples: [
      'Website root url',
    ],
  },
  landing_page: {
    name: 'Landing Pages',
    description: 'Pages designed to convert visitors into leads',
    examples: [
      'Product-Specific Pages',
      'Campaign/Promo Pages',
      'Ad Destination Pages',
      'Partner/Co-Marketing Pages',
    ],
  },
  product_service_page: {
    name: 'Product & Service Pages',
    description: 'Pages dedicated to specific products or services',
    examples: [
      'Product Details (D2C, SaaS Features, Banking Products)',
      'Pricing Pages',
      'Plan Comparison Pages',
      'Use Case / Industry Pages',
      'Add-Ons or Extensions',
    ],
  },
  content_marketing: {
    name: 'Content Marketing',
    description: 'Pages dedicated to content marketing',
    examples: [
      'Blog Articles',
      'Guides & How-Tos',
      'Webinars & Events',
      'News & Announcements',
      'Newsletters / Email Archives',
    ],
  },
  resource_center: {
    name: 'Resource Center',
    description: 'Extended resources for users',
    examples: [
      'Whitepapers / eBooks',
      'Case Studies / Customer Stories',
      'Infographics / Visual Assets',
      'Templates / Tools',
      'Research Reports',
    ],
  },
  help_support: {
    name: 'Help & Support',
    description: 'Pages dedicated to helping users interact with the product or service',
    examples: [
      'Help Center / Knowledge Base',
      'FAQ Pages',
      'Troubleshooting Articles',
      'Product Tutorials',
      'Community Forums',
    ],
  },
  legal_compliance: {
    name: 'Legal & Compliance',
    description: 'Pages dedicated to legal and compliance',
    examples: [
      'Terms & Conditions',
      'Privacy Policy',
      'Cookie Policy',
      'Regulatory Disclosures (e.g. banking, fintech)',
      'Accessibility Statement',
    ],
  },
  company_brand: {
    name: 'Company & Brand',
    description: 'Pages dedicated to company and brand',
    examples: [
      'About / Our Story',
      'Careers',
      'Leadership / Team Bios',
      'Press / Media Kit',
      'Social Impact / ESG / Sustainability',
    ],
  },
  account_portal: {
    name: 'Account & Portal Areas',
    description: 'Pages dedicated to product usage or management',
    examples: [
      'Customer Portals',
      'Login / Signup Pages',
      'Dashboard Landing',
      'Account Settings / Billing / Subscriptions',
    ],
  },
  transactional_pages: {
    name: 'Transactional Pages',
    description: 'Pages dedicated to transactions or commercial intent',
    examples: [
      'Checkout / Payment',
      'Cart / Review',
      'Thank You / Confirmation',
      'Upsell / Cross-Sell Pages',
    ],
  },
  microsites_campaign_sites: {
    name: 'Microsites & Campaign Sites',
    description: 'Pages intended for specific or time bound marketing efforts',
    examples: [
      'Seasonal Campaigns',
      'Launch Microsites',
      'Event Mini-sites',
      'Product Drops / Waitlists',
    ],
  },
  third_party_platforms: {
    name: 'Third-Party Platforms (Off-Site)',
    description: 'Pages dedicated to hosting integrations and other third party contributed content',
    examples: [
      'App Store Listings',
      'Partner Marketplaces',
      'Review Content',
    ],
  },
  unknown: {
    name: 'Unknown',
    description: 'Pages that do not fit into any of the above categories',
    examples: [],
  },
} as const satisfies Record<typeof ContentPlacementTaxonomyKeys[number], TaxonomyDefinition>

const ContentFormatTaxonomyKeys = [
  'educational',
  'informational',
  'list_based',
  'comparative',
  'user_testimonial',
  'thought_leadership',
  'news',
  'media_rich',
  'user_generated',
  'unknown',
] as const

const KnownContentFormatTaxonomyKeys = ContentFormatTaxonomyKeys.filter((key) => key !== 'unknown')

const ContentFormatTaxonomy = {
  educational: {
    name: 'Educational',
    description: 'Content that educates, explains, or teaches a concept.',
    examples: [
      'How-To Guides – Step-by-step instructional content',
      'Tutorials – Often product-specific, walkthrough-focused',
      'Beginner’s Guides – “What is…” style, designed for top-of-funnel education',
      'Explainers – Clarify a concept, process, or trend',
    ],
  },
  informational: {
    name: 'Informational',
    description: 'Content provides unguided facts or information.',
    examples: [
      'Glossaries / Definition Pages – SEO-friendly one-topic pages for terminologies',
      'FAQs – Often targeting long-tail queries',
    ],
  },
  list_based: {
    name: 'List-Based',
    description: 'Content that provides a list of items, tools, or ideas.',
    examples: [
      'Listicles – “Top 10,” “Best of,” “X Ideas for…”',
      'Roundups – Tools, products, services, examples',
      'Checklists – Often downloadable or interactive, for planning or prep',
    ],
  },
  comparative: {
    name: 'Comparative / Decision-Support',
    description: 'Content that compares or ranks products or services.',
    examples: [
      'Product Comparisons – A vs B, side-by-sides, product alternatives',
      '“Best X for Y” Articles – Product/service rankings by use case or audience',
      'Feature Breakdowns – Detailed specs, pros/cons, pricing vs competitors',
      'Buyer’s Guides – Broader view combining comparisons, use cases, and CTAs',
    ],
  },
  user_testimonial: {
    name: 'Transactional / Commercial-Intent',
    description: 'Content that provides testimonials or reviews of products or services.',
    examples: [
      'Reviews – Product or service evaluations (editorial or customer-generated)',
      'Case Studies – Real-world applications, results, proof',
      'Use Case Pages – Framed around a need or industry',
      'Success Stories – Especially relevant for SaaS and service businesses',
    ],
  },
  thought_leadership: {
    name: 'Thought Leadership',
    description: 'Content that provides expert insights or opinion pieces.',
    examples: [
      'Op-Eds / Opinion Pieces – Founder/exec voice or brand stance',
      'Trend Analyses – “The Future of…” or industry changes',
      'Interviews / Q&A – With experts, customers, partners',
      'Research & Reports – Original studies, surveys, proprietary insights',
    ],
  },
  news: {
    name: 'News & Updates',
    description: 'Content that provides news or updates about products or services.',
    examples: [
      'Announcements – Product releases, partnerships',
      'Event Recaps / Promos – Webinars, conferences',
      'Changelogs / Release Notes – Especially for SaaS/tech brands',
      'Press Releases – Optimized for news search / syndication',
    ],
  },
  media_rich: {
    name: 'Media-Rich / Interactive',
    description: 'Content is primarily rich media or other highly interactive elements.',
    examples: [
      'Infographics – Visual storytelling, stats, frameworks',
      'Interactive Tools – Calculators, quizzes, configurators',
      'Videos – Embedded or standalone pages (often paired with transcripts)',
      'Slides / Decks – Especially in B2B/enterprise',
      'Podcasts & Transcripts – With show notes and supporting content',
    ],
  },
  user_generated: {
    name: 'User-Generated & Community',
    description: 'Content that is generated by users or as part of a community.',
    examples: [
      'Forum Threads / Discussions – Indexed in platforms like Reddit or Discourse',
    ],
  },
  unknown: {
    name: 'Unknown',
    description: 'Content that does not fit into any defined category',
    examples: [],
  },
} as const satisfies Record<typeof ContentFormatTaxonomyKeys[number], TaxonomyDefinition>

const ContentSourceTypeTaxonomyKeys = [
  'brand',
  'news_publisher',
  'aggregator_reviewer',
  'social_community',
  'reference_educational',
  'platform_tool',
  'video_media_host',
  'unknown',
] as const

const KnownContentSourceTypeTaxonomyKeys = ContentSourceTypeTaxonomyKeys.filter((key) => key !== 'unknown')

const ContentSourceTypeTaxonomy = {
  brand: {
    name: 'Brand',
    description: 'Websites directly owned by a company that offers a product or service in the category.',
    examples: [
      'D2C brand websites (e.g., allbirds.com)',
      'SaaS company sites (e.g., notion.so)',
      'Service provider sites (e.g., turboTax.intuit.com)',
      'Banking/fintech platforms (e.g., chime.com)',
      'Product-specific microsites or campaigns',
    ],
  },
  news_publisher: {
    name: 'News / Publisher',
    description: 'Outlets primarily focused on reporting or editorial content.',
    examples: [
      'General media (e.g., cnn.com, nytimes.com)',
      'Industry-specific news (e.g., techcrunch.com, modernretail.co)',
      'Niche publishers (e.g., bankrate.com, wirecutter.com)',
    ],
  },
  aggregator_reviewer: {
    name: 'Aggregator / Reviewer',
    description: 'Sites that compile, compare, and/or review products or services from multiple brands.',
    examples: [
      'Review aggregators (e.g., G2.com, Trustpilot.com)',
      'Affiliate listicle sites (e.g., nerdwallet.com, The Strategist)',
      'Comparison engines (e.g., finder.com, versus.com)',
      'Vertical marketplaces or directories (e.g., capterra.com, tripadvisor.com)',
    ],
  },
  social_community: {
    name: 'Social / Community',
    description: 'Platforms where content is user-generated or discussion-based.',
    examples: [
      'Forums and discussion boards (e.g., reddit.com, quora.com)',
      'Social Q&A (e.g., stackexchange.com, hackernews.ycombinator.com)',
      'Group platforms (e.g., facebook.com/groups/, discord links when indexed)',
    ],
  },
  reference_educational: {
    name: 'Reference / Educational',
    description: 'Sites designed primarily to inform, explain, or define concepts.',
    examples: [
      'Encyclopedic sources (e.g., wikipedia.org)',
      'Glossaries or educational portals (e.g., investopedia.com)',
      'Institutional/academic (.edu, .gov, or nonprofit orgs)',
      'How-to sites (e.g., wikihow.com)',
    ],
  },
  platform_tool: {
    name: 'Platform / Tool',
    description: 'Functional or utility-based sites where the core value is interactive or technical.',
    examples: [
      'App stores (e.g., apps.apple.com, play.google.com)',
      'Calculators, templates, or widgets (e.g., calculator.net)',
      'Developer tools and code sharing (e.g., github.com)',
    ],
  },
  video_media_host: {
    name: 'Video / Media Host',
    description: 'Platforms where primary content is video, audio, or visual.',
    examples: [
      'YouTube',
      'Vimeo',
      'Podcast directories (e.g., Spotify, Apple Podcasts)',
      'Image hosts (e.g., Flickr, Unsplash, for image packs)',
    ],
  },
  unknown: {
    name: 'Unknown',
    description: 'Pages that do not fit into any defined category',
    examples: [],
  },
} as const satisfies Record<(typeof ContentSourceTypeTaxonomyKeys)[number], TaxonomyDefinition>

export const Taxonomies = {
  ContentPlacement: ContentPlacementTaxonomy,
  ContentFormat: ContentFormatTaxonomy,
  ContentSourceType: ContentSourceTypeTaxonomy,
} as const

export const TaxonomyKeys = {
  ContentPlacement: ContentPlacementTaxonomyKeys,
  ContentFormat: ContentFormatTaxonomyKeys,
  ContentSourceType: ContentSourceTypeTaxonomyKeys,
} as const

export const TaxonomyKnownKeys = {
  ContentPlacement: KnownContentPlacementTaxonomyKeys,
  ContentFormat: KnownContentFormatTaxonomyKeys,
  ContentSourceType: KnownContentSourceTypeTaxonomyKeys,
}

export const ContentPlacement = z.enum(ContentPlacementTaxonomyKeys)
export const ContentFormat = z.enum(ContentFormatTaxonomyKeys)
export const ContentSourceType = z.enum(ContentSourceTypeTaxonomyKeys)

export type ContentPlacement = (typeof ContentPlacementTaxonomyKeys)[number]
export type ContentFormat = (typeof ContentFormatTaxonomyKeys)[number]
export type ContentSourceType = (typeof ContentSourceTypeTaxonomyKeys)[number]

export const parseContentPlacement = (value: string): ContentPlacement => {
  const result = ContentPlacement.safeParse(value)
  if (!result.success) {
    return 'unknown'
  }
  return result.data
}

export const parseContentFormat = (value: string): ContentFormat => {
  const result = ContentFormat.safeParse(value)
  if (!result.success) {
    return 'unknown'
  }
  return result.data
}

export const parseContentSourceType = (value: string): ContentSourceType => {
  const result = ContentSourceType.safeParse(value)
  if (!result.success) {
    return 'unknown'
  }
  return result.data
}
  