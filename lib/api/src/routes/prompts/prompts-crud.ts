import { z } from 'zod'
import { t } from '../t'
import { loadPromptTableData as loadPromptTableDataController } from '../../controllers/prompts/loadPromptTableData'
import { loadPromptTopBrands as loadPromptTopBrandsController } from '../../controllers/prompts/loadPromptSetDetails'
import { deletePrompt as deletePromptController } from '../../controllers/prompts/deletePrompt'
import { createPrompts as createPromptsController } from '../../controllers/prompts/createPrompts'
import { loadCompetitiveScores } from '../../controllers/prompts/loadCompetitiveScores'

export const loadPromptTableData = t.procedure
  .input(z.object({
    brandId: z.string(),
    topic: z.string().optional(),
    limit: z.number().optional(),
    cursor: z.string().optional()
  }))
  .query(async ({ input, ctx }) => {
    const { brandId, topic, limit, cursor } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    return loadPromptTableDataController(
      ctx,
      brandId,
      topic,
      limit,
      cursor
    )
  })

export const deletePrompt = t.procedure
  .input(z.object({
    brandId: z.string(),
    promptId: z.string()
  }))
  .mutation(async ({ input, ctx }) => {
    const { brandId, promptId } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    return deletePromptController(ctx, brandId, promptId)
  })

export const createPrompts = t.procedure
  .input(z.object({
    brandId: z.string(),
    dataFill: z.enum(['none', 'today']).optional(),
    prompts: z.array(z.object({
      prompt: z.string(),
      category: z.string(),
      source: z.string(),
    })),
  }))
  .mutation(async ({ input, ctx }) => {
    const { brandId, prompts, dataFill } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    return createPromptsController(ctx, prompts.map(p => ({ ...p, brandId })), dataFill)
  })
  
export const loadPromptTopBrands = t.procedure
  .input(z.object({
    brandId: z.string(),
    promptId: z.string()
  }))
  .query(async ({ input, ctx }) => {
    const { brandId, promptId } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    return loadPromptTopBrandsController(
      ctx,
      brandId,
      promptId
    )
  })

export const loadPromptCompetitiveScores = t.procedure
  .input(z.object({
    brandId: z.string(),
    promptId: z.string()
  }))
  .query(async ({ input, ctx }) => {
    const { brandId, promptId } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    return loadCompetitiveScores(
      ctx,
      {
        brandId,
        promptIds: [promptId]
      }
    )
  })

export const loadPrompt = t.procedure
  .input(z.object({
    brandId: z.string(),
    promptId: z.string()
  }))
  .query(async ({ input, ctx }) => {
    const { brandId, promptId } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    const prompt = await ctx.services.readDb.analytics.prompts.loadById(promptId)
    if (!prompt || prompt.brandId !== brandId) {
      throw new Response('Not found', { status: 404 })
    }
    return prompt
  })
  