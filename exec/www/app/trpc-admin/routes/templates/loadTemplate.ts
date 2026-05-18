import { z } from 'zod'
import { t } from '~/trpc-admin/routes/t'

export const loadTemplate = t.procedure
  .input(z.object({ id: z.string() }))
  .query(async ({ input, ctx }) => {
    return ctx.services.readDb.templates.loadById(input.id)
  })
