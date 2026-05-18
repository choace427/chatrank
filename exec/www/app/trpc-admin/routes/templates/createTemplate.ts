import { z } from 'zod'
import { t } from '~/trpc-admin/routes/t'

export const createTemplate = t.procedure
  .input(z.object({
    name: z.string(),
    description: z.string().optional(),
    content: z.string(),
    contentPlacements: z.array(z.string()).optional().default([]),
    contentFormats: z.array(z.string()).optional().default([]),
    contentSourceTypes: z.array(z.string()).optional().default([]),
    contentEmbedding: z.array(z.number()).optional(),
  }))
  .mutation(async ({ input, ctx }) => {
    const template = await ctx.services.db.templates.create({
      name: input.name,
      description: input.description,
      content: input.content,
      contentPlacements: input.contentPlacements ?? [],
      contentFormats: input.contentFormats ?? [],
      contentSourceTypes: input.contentSourceTypes ?? [],
      contentEmbedding: input.contentEmbedding,
    });
    return template;
  });
