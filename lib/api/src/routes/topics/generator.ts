import { t } from "../t"
import z from 'zod'
import { loadMetadata, getSummaryAndClassification } from '../../controllers/metadata/loadMetadata';
import { promptGenerator, topicGenerator } from '@chatrank/prompts'

export const generateTopicPromptSuggestions = t.procedure
  .input(z.object({
    brandId: z.string(),
    focus: z.string(),
    formData: z.array(z.string()),
  }))
  .mutation(async ({ input, ctx }) => {
    const { brandId, focus, formData } = input
    const brandMetadata = await loadMetadata(brandId, ctx)
    const classification = getSummaryAndClassification(brandMetadata)
    let data = null
    if (focus === 'expand-brand') {
      data = await promptGenerator.getExpandedBrand(brandMetadata.description, classification, formData, ctx.services.gptReasoningMedium)
    } else if (focus === 'users') {
      data = await promptGenerator.getUserSegmentPrompts(brandMetadata.description, classification, formData, ctx.services.gptReasoningFast)
    } else if (focus === 'competitors') {
      data = await promptGenerator.getCompetitorsPrompts(brandMetadata.description, classification, formData, ctx.services.gptReasoningFast)
    } else if (focus === 'product') {
      data = await promptGenerator.getProductPrompts(brandMetadata.description, classification, formData, ctx.services.gptReasoningFast)
    } else if (focus === 'other') {
      data = await promptGenerator.getOpenEndedPrompts(brandMetadata.description, classification, formData, ctx.services.gptReasoningFast)
    }

    if (!data) {
      throw new Error("Failed to generate topic")
    }
    return data
  })

export const generateOnboardingTopics = t.procedure
  .input(z.object({
    brandId: z.string(),
  }))
  .query(async ({ input, ctx }) => {
    const { brandId } = input
    await ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    await ctx.services.webappCache.reloadBrand(brandId)
    const brand = await ctx.services.webappCache.getBrandOr404(brandId)
    const brandMetadata = await loadMetadata(brandId, ctx)
    const classification = getSummaryAndClassification(brandMetadata)
    return topicGenerator.generateTopics(ctx.services.gptReasoningFast, {
      brandName: brand.name,
      brandDomain: brand.domain ?? 'no domain',
      brandDescription: brandMetadata.description,
      brandClassification: classification,
      userPersonas: brandMetadata.targetAudiences.join(', '),
      verticals: brandMetadata.verticals.join(', '),
    })
  })