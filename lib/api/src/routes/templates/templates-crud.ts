import { t } from '../t'
import { z } from 'zod'
import { contentTaxonomies } from '@chatrank/interface'

export const searchTemplates = t.procedure
  .input(z.object({
    query: z.string(),
    limit: z.number().optional(),
    offset: z.number().optional(),
    contentFormats: z.array(contentTaxonomies.ContentFormat).optional(),
    contentPlacements: z.array(contentTaxonomies.ContentPlacement).optional(),
    contentSourceTypes: z.array(contentTaxonomies.ContentSourceType).optional(),
  }))
  .query(async ({ ctx, input }) => {
    let embedding = undefined
    if (input.query.length > 0) {
      embedding = (await ctx.services.gptGeneralLow.getEmbeddings([input.query])).results[0][1]
    }
    return ctx.services.readDb.templates.search(input.limit ?? 50, input.offset ?? 0, embedding, {
      contentFormats: input.contentFormats,
      contentPlacements: input.contentPlacements,
      contentSourceTypes: input.contentSourceTypes,
    });
  });
