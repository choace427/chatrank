import { AbstractAI, ChatMessage } from '../interface'
import * as util from '../util'
import dedent from 'dedent';
import { z } from 'zod'

const contentFormatTaxonomyDescription = dedent`
  The following are valid options for content format:

  "educational" - Educational
    •	How-To Guides – Step-by-step instructional content
    •	Tutorials – Often product-specific, walkthrough-focused
    •	Beginner’s Guides – “What is…” style, designed for top-of-funnel education
    •	Explainers – Clarify a concept, process, or trend

  "informational" - Informational
    •	Glossaries / Definition Pages – SEO-friendly one-topic pages for terminologies
    •	FAQs – Often targeting long-tail queries

  "list_based" - List-Based
    •	Listicles – “Top 10,” “Best of,” “X Ideas for…”
    •	Roundups – Tools, products, services, examples
    •	Checklists – Often downloadable or interactive, for planning or prep

  "comparative" - Comparative / Decision-Support
    •	Product Comparisons – A vs B, side-by-sides, product alternatives
    •	“Best X for Y” Articles – Product/service rankings by use case or audience
    •	Feature Breakdowns – Detailed specs, pros/cons, pricing vs competitors
    •	Buyer’s Guides – Broader view combining comparisons, use cases, and CTAs

  "user_testimonial" - Transactional / Commercial-Intent
    •	Reviews – Product or service evaluations (editorial or customer-generated)
    •	Case Studies – Real-world applications, results, proof
    •	Use Case Pages – Framed around a need or industry
    •	Success Stories – Especially relevant for SaaS and service businesses

  "thought_leadership" - Thought Leadership
    •	Op-Eds / Opinion Pieces – Founder/exec voice or brand stance
    •	Trend Analyses – “The Future of…” or industry changes
    •	Interviews / Q&A – With experts, customers, partners
    •	Research & Reports – Original studies, surveys, proprietary insights

  "news" - News & Updates
    •	Announcements – Product releases, partnerships
    •	Event Recaps / Promos – Webinars, conferences
    •	Changelogs / Release Notes – Especially for SaaS/tech brands
    •	Press Releases – Optimized for news search / syndication

  "media_rich" - Media-Rich / Interactive
    •	Infographics – Visual storytelling, stats, frameworks
    •	Interactive Tools – Calculators, quizzes, configurators
    •	Videos – Embedded or standalone pages (often paired with transcripts)
    •	Slides / Decks – Especially in B2B/enterprise
    •	Podcasts & Transcripts – With show notes and supporting content

  "user_generated" - User-Generated & Community
    •	Forum Threads / Discussions – Indexed in platforms like Reddit or Discourse
`

const placementTaxonomyDescription = dedent`
  The following are the valid options for page placement:
  Make sure to take into account the url, title, and content of the page.
  The url and title will most likely be the primary factor in determining placement.
  
  "homepage" - Homepage
    •	Root entry point
    •	Often the first impression and brand-level messaging

  "landing_page" - Landing Pages
    •	Product-Specific Pages
    •	Campaign/Promo Pages
    •	Ad Destination Pages
    •	Partner/Co-Marketing Pages

  "product_service_page" - Product & Service Pages
    •	Product Details (D2C, SaaS Features, Banking Products)
    •	Pricing Pages
    •	Plan Comparison Pages
    •	Use Case / Industry Pages
    •	Add-Ons or Extensions

  "content_marketing" - Content Marketing
    •	Blog Articles
    •	Guides & How-Tos
    •	Webinars & Events
    •	News & Announcements
    •	Newsletters / Email Archives

  "resource_center" - Resource Center
    •	Whitepapers / eBooks
    •	Case Studies / Customer Stories
    •	Infographics / Visual Assets
    •	Templates / Tools
    •	Research Reports

  "help_support" - Help & Support
    •	Help Center / Knowledge Base
    •	FAQ Pages
    •	Troubleshooting Articles
    •	Product Tutorials
    •	Community Forums

  "legal_compliance" - Legal & Compliance
    •	Terms & Conditions
    •	Privacy Policy
    •	Cookie Policy
    •	Regulatory Disclosures (e.g. banking, fintech)
    •	Accessibility Statement

  "company_brand" - Company & Brand
    •	About / Our Story
    •	Careers
    •	Leadership / Team Bios
    •	Press / Media Kit
    •	Social Impact / ESG / Sustainability

  "account_portal" - Account & Portal Areas
    •	Customer Portals
    •	Login / Signup Pages
    •	Dashboard Landing
    •	Account Settings / Billing / Subscriptions

  "transactional_pages" - Transactional Pages
    •	Checkout / Payment
    •	Cart / Review
    •	Thank You / Confirmation
    •	Upsell / Cross-Sell Pages

  "microsites_campaign_sites" - Microsites & Campaign Sites
    •	Seasonal Campaigns
    •	Launch Microsites
    •	Event Mini-sites
    •	Product Drops / Waitlists

  "third_party_platforms" - Third-Party Platforms (Off-Site)
    •	App Store Listings
    •	Partner Marketplaces (Amazon, Shopify App Store, etc.)
    •	Review Sites (G2, Trustpilot, etc.)
    •	Social Media Content Hubs

  "unknown" - Unknown
    •	Pages that do not fit into any of the above categories
`


const contentSourceTypeDescription = dedent`
  The following are the valid options for content source type:

  "brand" - Brand
    Websites directly owned by a company that offers a product or service in the category.
    •	D2C brand websites (e.g., allbirds.com)
    •	SaaS company sites (e.g., notion.so)
    •	Service provider sites (e.g., turboTax.intuit.com)
    •	Banking/fintech platforms (e.g., chime.com)
    •	Product-specific microsites or campaigns

  "news_publisher" - News / Publisher
    Outlets primarily focused on reporting or editorial content.
    •	General media (e.g., cnn.com, nytimes.com)
    •	Industry-specific news (e.g., techcrunch.com, modernretail.co)
    •	Niche publishers (e.g., bankrate.com, wirecutter.com)

  "aggregator_reviewer" - Aggregator / Reviewer
    Sites that compile, compare, and/or review products or services from multiple brands.
    •	Review aggregators (e.g., G2.com, Trustpilot.com)
    •	Affiliate listicle sites (e.g., nerdwallet.com, The Strategist)
    •	Comparison engines (e.g., finder.com, versus.com)
    •	Vertical marketplaces or directories (e.g., capterra.com, tripadvisor.com)

  "social_community" - Social / Community
    Platforms where content is user-generated or discussion-based.
    •	Forums and discussion boards (e.g., reddit.com, quora.com)
    •	Social Q&A (e.g., stackexchange.com, hackernews.ycombinator.com)
    •	Group platforms (e.g., facebook.com/groups/, discord links when indexed)

  "reference_educational" - Reference / Educational
    Sites designed primarily to inform, explain, or define concepts.
    •	Encyclopedic sources (e.g., wikipedia.org)
    •	Glossaries or educational portals (e.g., investopedia.com)
    •	Institutional/academic (.edu, .gov, or nonprofit orgs)
    •	How-to sites (e.g., wikihow.com)

  "platform_tool" - Platform / Tool
    Functional or utility-based sites where the core value is interactive or technical.
    •	App stores (e.g., apps.apple.com, play.google.com)
    •	Calculators, templates, or widgets (e.g., calculator.net)
    •	Developer tools and code sharing (e.g., github.com)

  "video_media_host" - Video / Media Host
    Platforms where primary content is video, audio, or visual.
    •	YouTube
    •	Vimeo
    •	Podcast directories (e.g., Spotify, Apple Podcasts)
    •	Image hosts (e.g., Flickr, Unsplash, for image packs)
`

const PageMetadataResult = z.object({
  contentFormat: z.string(),
  placement: z.string(),
  contentSourceType: z.string(),
})

type PageMetadataResult = z.infer<typeof PageMetadataResult>
const PageMetadataResultSchema = util.toSchema(PageMetadataResult, 'page_metadata')

type PageMetadataReturn = PageMetadataResult & {
  url: string
  title: string
}

export const getPageMetadata = async (
  ai: AbstractAI,
  page: {
    url: string;
    title: string,
    snippet: string
  },
): Promise<PageMetadataReturn> => {
  const formatWebsite = dedent`
    webpage:
      url: ${page.url}
      title: ${page.title}
      snippet: ${page.snippet}
  `
  const messages = [
    util.systemMsg(dedent`
      You will be given a web page (including url, title, and content). Your job is to determine the content format and placement for the page.

      Return a valid JSON object with no other text. Do not explain or add code formatting blocks. Only return the JSON object.

      The JSON object should be structured as follows (example for "best databases for analytics"):
      {
        "contentFormat": "list_based",
        "placement": "content_marketing",
        "contentSourceType": "brand"
      }
    `),
    util.systemMsg([contentFormatTaxonomyDescription, placementTaxonomyDescription, contentSourceTypeDescription].join('\n\n')),
    util.userMsg(formatWebsite),
  ] as ChatMessage[]
  const response = await ai.getJSONCompletion(messages, PageMetadataResultSchema)

  return {
    ...response.content,
    url: page.url,
    title: page.title,
  }
}
