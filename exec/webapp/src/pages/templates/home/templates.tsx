import { template as bestXyzProviders } from './templates-list/best-xyz-providers'
import { Template } from './templates-list/interface'

export const templates: (Template & { id: string })[] = [
  bestXyzProviders,
  { ...bestXyzProviders, contentFormat: 'educational' as Template['contentFormat'] },
  { ...bestXyzProviders, contentFormat: 'informational' as Template['contentFormat'] },
  { ...bestXyzProviders, contentFormat: 'list_based' as Template['contentFormat'] },
  { ...bestXyzProviders, contentFormat: 'comparative' as Template['contentFormat'] },
  { ...bestXyzProviders, contentFormat: 'user_testimonial' as Template['contentFormat'] },
  { ...bestXyzProviders, contentFormat: 'thought_leadership' as Template['contentFormat'] },
  { ...bestXyzProviders, contentFormat: 'news' as Template['contentFormat'] },
  { ...bestXyzProviders, contentFormat: 'media_rich' as Template['contentFormat'] },
  { ...bestXyzProviders, contentFormat: 'user_generated' as Template['contentFormat'] },
  bestXyzProviders,
  bestXyzProviders,
  bestXyzProviders,
  bestXyzProviders,
  bestXyzProviders,
  bestXyzProviders,
  bestXyzProviders,
].map((template, index) => ({
  ...template,
  id: `template-${index}`,
}))
