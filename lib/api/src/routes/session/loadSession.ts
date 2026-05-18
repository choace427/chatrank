import { t } from '../t'
import { loadClientSession } from '../../context/session'
import { toClientConfig } from '../../controllers/config/ClientConfig'

export const loadSession = t.procedure
  .query(async ({ ctx }) => {
    return loadClientSession(ctx.cloudflareContext, ctx.request)
  });

export const loadClientConfig = t.procedure
  .query(async ({ ctx }) => {
    return toClientConfig(ctx.env)
  })
  
