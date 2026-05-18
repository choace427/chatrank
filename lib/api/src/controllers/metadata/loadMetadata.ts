import { getBrandMetadata } from '@chatrank/prompts'
import { AppServerContext } from '../../context';
import { SelectBrandMetadata } from '@chatrank/db';

export const loadMetadata = async (brandId: string, context: AppServerContext, forceRegenerate = false) => {
  const brand = await context.services.readDb.brands.loadById(brandId)
  if (!brand) {
    throw new Error('Brand not found')
  }

  const brandMetadata = await context.services.readDb.brandMetadata.loadByBrandId(brandId)
  if (!brandMetadata || brandMetadata.generatedForDomain !== brand.domain || forceRegenerate) {
    const meta = await getBrandMetadata(`${brand.name} (${brand.domain})`, context.services.openAi.asUncached(), context.services.tavily)
    if (brandMetadata) {
      return context.services.db.brandMetadata.update(brandId, { ...meta.brandMetadata, generatedForDomain: brand.domain })
    }
    return context.services.db.brandMetadata.create({ brandId, generatedForDomain: brand.domain, ...meta.brandMetadata })
  }
  return brandMetadata
}

export const getSummaryAndClassification = (metadata: SelectBrandMetadata): string => {
  if (metadata.locality === 'global') return `a global ${metadata.classification}`
  if (metadata.locality === 'regional') return `a regional ${metadata.classification} in ${metadata.location}`
  if (metadata.locality === 'local') return `a local ${metadata.classification} in ${metadata.location}`
  return 'a brand'
}

