import { z } from 'zod'
import { t } from '~/trpc-admin/routes/t'

export const updateTemplate = t.procedure
  .input(z.object({
    id: z.string(),
    name: z.string().optional(),
    description: z.string().optional(),
    content: z.string().optional(),
    contentPlacements: z.array(z.string()).optional(),
    contentFormats: z.array(z.string()).optional(),
    contentSourceTypes: z.array(z.string()).optional(),
    contentEmbedding: z.array(z.number()).optional(),
    published: z.boolean().optional(),
  }))
  .mutation(async ({ input, ctx }) => {
    const { id, ...updates } = input;
    const last = await ctx.services.readDb.templates.loadById(id);
    if (updates.content && last.content !== updates.content) {
      const embeddings = await ctx.services.gptGeneralLow.getEmbeddings([updates.content])
      updates.contentEmbedding = embeddings.results[0][1]
    }
    const updated = await ctx.services.db.templates.update(id, updates);
    return updated;
  });