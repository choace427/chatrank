export type Template = {
  title: string
  description: string
  content: string
  contentPlacement: 'homepage' |
    'landing_page' |
    'product_service_page' |
    'content_marketing' |
    'resource_center' |
    'help_support' |
    'legal_compliance' |
    'company_brand' |
    'account_portal' |
    'transactional_pages' |
    'microsites_campaign_sites' |
    'third_party_platforms' |
    'unknown'
  contentFormat: 'educational' | 'informational' | 'list_based' | 'comparative' | 'user_testimonial' | 'thought_leadership' | 'news' | 'media_rich' | 'user_generated'
  contentSourceType: 'brand' |
    'news_publisher' |
    'aggregator_reviewer' |
    'social_community' |
    'reference_educational' |
    'platform_tool' |
    'video_media_host'
}
