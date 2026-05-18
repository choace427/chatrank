import { t } from '../t'
import { z } from 'zod'

import { loadLLMsTxt as loadLLmTxtController } from '../../controllers/llm-txt'

export const loadLLMsTxt = t.procedure
  .input(z.object({
    brandId: z.string(),
  }))
  .query(({ input, ctx }) => {
    ctx.services.webappCache.checkBrand(ctx.auth, input.brandId)
    return loadLLmTxtController({ brandId: input.brandId, db: ctx.services.readDb })
  })
