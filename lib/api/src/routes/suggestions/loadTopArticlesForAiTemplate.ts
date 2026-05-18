import { t } from '../t'
import { z } from 'zod'

import { contentTaxonomies } from '@chatrank/interface'

export const loadTopArticlesForAiTemplate = t.procedure
  .input(z.object({
    brandId: z.string(),
    date: z.string(),
    contentFormats: z.array(contentTaxonomies.ContentFormat).optional(),
    contentPlacements: z.array(contentTaxonomies.ContentPlacement).optional(),
    contentSourceTypes: z.array(contentTaxonomies.ContentSourceType).optional(),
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
    const articles = await ctx.services.readDb.analytics.rankCitations.topResultsByBrandAndPromptIdAndTaxonomy({
      promptIds,
      startDate: input.date,
      endDate: input.date,
      contentFormats: input.contentFormats ?? [...contentTaxonomies.TaxonomyKeys.ContentFormat],
      contentPlacements: input.contentPlacements ?? [...contentTaxonomies.TaxonomyKeys.ContentPlacement],
      contentSourceTypes: input.contentSourceTypes ?? [...contentTaxonomies.TaxonomyKeys.ContentSourceType],
      limit: input.limit
    })
    return articles
  });
