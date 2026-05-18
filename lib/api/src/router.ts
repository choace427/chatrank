import { t } from './routes/t'

import { listUsers } from './routes/users/list'
import { inviteUser } from './routes/users/invite'
import * as templates from './routes/templates/templates-crud'
import * as suggestions from './routes/suggestions'
import * as scraper from './routes/scraper'
import * as session from './routes/session'
import * as brands from './routes/brands'
import * as organizations from './routes/organizations'
import * as prompts from './routes/prompts/prompts-crud'
import * as topics from './routes/topics'
import * as charts from './routes/charts/charts'
import * as users from './routes/users'
import * as llmTxt from './routes/llm-txt'
import * as citations from './routes/citations/load'
import * as brandMetadata from './routes/brand-metadata'
import * as engagement from './routes/engagement'
import * as integrations from './routes/integrations'

export const appRouter = t.router({
  listUsers,
  inviteUser,
  templates,
  suggestions,
  scraper,
  session,
  brands,
  organizations,
  prompts,
  topics,
  charts,
  users,
  llmTxt,
  citations,
  engagement,
  brandMetadata,
  integrations,
});

// export type definition of API
export type AppRouter = typeof appRouter;
