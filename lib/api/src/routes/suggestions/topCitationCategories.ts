import { t } from '../t'
import { z } from 'zod'

import { contentTaxonomies } from '@chatrank/interface'
import { getMonthWindowStart } from '../../controllers/common/dates'

export const loadTopCitationCategories = t.procedure
  .input(z.object({
    brandId: z.string(),
    date: z.string(),
    sourceTypes: z.array(contentTaxonomies.ContentSourceType).optional(),
    contentFormats: z.array(contentTaxonomies.ContentFormat).optional(),
    contentPlacements: z.array(contentTaxonomies.ContentPlacement).optional(),
    topic: z.string().optional(),
    promptId: z.string().optional(),
    limit: z.number().optional().default(10),
  }))
  .query(async ({ ctx, input }) => {
    ctx.services.webappCache.checkBrand(ctx.auth, input.brandId)
    const promptIds = input.promptId ? [input.promptId] : []
    if (input.topic) {
      const topicIds = await ctx.services.readDb.analytics.prompts.listAllIdsByTopic(input.topic, input.brandId)
      promptIds.push(...topicIds)
    }
    const metadataStats = await ctx.services.readDb.analytics.rankCitations.loadMetadataStats(
      promptIds,
      getMonthWindowStart(input.date),
      input.date,
      input.sourceTypes ?? [...contentTaxonomies.TaxonomyKeys.ContentSourceType],
      input.contentFormats ?? [...contentTaxonomies.TaxonomyKeys.ContentFormat],
      input.contentPlacements ?? [...contentTaxonomies.TaxonomyKeys.ContentPlacement],
      input.limit
    )
    return metadataStats
  });
