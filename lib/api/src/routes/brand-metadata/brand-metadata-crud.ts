import { t } from '../t'
import { z } from 'zod'

import { loadMetadata as loadMetadataController } from '../../controllers/metadata/loadMetadata'

export const loadMetadata = t.procedure
  .input(z.object({
    brandId: z.string(),
  }))
  .query(async ({ ctx, input }) => {
    const { brandId } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    return await loadMetadataController(brandId, ctx)
  });

export const regenerateMetadata = t.procedure
  .input(z.object({
    brandId: z.string(),
    forceRegenerate: z.boolean().optional(),
  }))
  .mutation(async ({ ctx, input }) => {
    const { brandId, forceRegenerate } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    const data = await loadMetadataController(brandId, ctx, forceRegenerate)
    await ctx.services.webappCache.reloadBrand(brandId)
    return data
  });

export const updateMetadata = t.procedure
  .input(z.object({
    brandId: z.string(),
    metadata: z.object({
      classification: z.string().optional(),
      description: z.string().optional(),
      locality: z.string().optional(),
      location: z.string().nullable().optional(),
      niches: z.array(z.string()).optional(),
      targetAudiences: z.array(z.string()).optional(),
      verticals: z.array(z.string()).optional(),
    })
  }))
  .mutation(async ({ ctx, input }) => {
    const { brandId, metadata } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    await ctx.services.db.brandMetadata.update(brandId, metadata)
    await ctx.services.webappCache.reloadBrand(brandId)
    return await loadMetadataController(brandId, ctx)
  })

