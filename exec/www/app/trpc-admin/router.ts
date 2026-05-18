import { t } from './routes/t'
import { listTemplates } from './routes/templates/listTemplates'
import { createTemplate } from './routes/templates/createTemplate'
import { updateTemplate } from './routes/templates/updateTemplate'
import { loadTemplate } from './routes/templates/loadTemplate'
import { deleteTemplate } from './routes/templates/deleteTemplate'

export const adminRouter = t.router({
  listTemplates,
  createTemplate,
  updateTemplate,
  loadTemplate,
  deleteTemplate,
});

// export type definition of API
export type AdminRouter = typeof adminRouter;
