import { t } from '../t'
import { z } from 'zod'

export const lookupBrand = t.procedure
  .input(z.object({
    name: z.string(),
    referenceQuery: z.string().optional(),
  }))
  .query(async ({ ctx, input }) => {
    const { name, referenceQuery } = input
    ctx.auth.getUserSessionOrNoAuth()
    let brand = await ctx.services.webappCache.getOtherBrandMetadata(name)
    if (brand && brand.isUnknown && !brand.isAmbiguous) {
      // try websearch if unknown, not ambiguous - sometimes it's just a new brand
      brand = await ctx.services.webappCache.getOtherBrandMetadataReferenceQuery(name, '', true)
      if (brand && brand.isUnknown && !brand.isAmbiguous) {
        return brand
      }
    }
    if ((!brand || brand?.isUnknown) && referenceQuery) {
      brand = await ctx.services.webappCache.getOtherBrandMetadataReferenceQuery(name, referenceQuery)
    }
    if ((!brand || brand?.isUnknown)) {
      brand = await ctx.services.webappCache.getOtherBrandMetadataReferenceQuery(name, referenceQuery ?? '', true)
    }
    return brand
  });


