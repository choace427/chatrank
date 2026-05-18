import { t } from '~/trpc-admin/routes/t'

export const listTemplates = t.procedure
  .query(async ({ ctx }) => {
    return ctx.services.readDb.templates.list();
  });
  