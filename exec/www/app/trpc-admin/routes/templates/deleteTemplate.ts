import { z } from 'zod'
import { t } from '~/trpc-admin/routes/t'

export const deleteTemplate = t.procedure
  .input(z.object({ id: z.string() }))
  .mutation(async ({ input, ctx }) => {
    return ctx.services.db.templates.delete(input.id)
  })