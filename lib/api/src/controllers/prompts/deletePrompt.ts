import { AppServerContext } from '../../context'
import { cascadeDelete } from '@chatrank/db'

export const deletePrompt = async (ctx: AppServerContext, brandId: string, promptId: string): Promise<void> => {
  await ctx.services.webappCache.deletePrompt(brandId, promptId)
  await cascadeDelete(ctx.services.db, 'prompt', [promptId])
}