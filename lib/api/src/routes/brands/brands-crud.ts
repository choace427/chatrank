import { t } from '../t'
import { z } from 'zod'
import { getMetaFromUrl } from '../../controllers/metadata/getMetaFromUrl'
import { cleanDomain, filterNonNull } from '@chatrank/util'
import { runDataFill as runDataFillController } from '../../controllers/data-jobs/runDataFill'

export const loadAllUserBrands = t.procedure
  .query(async ({ ctx }) => {
    const user = ctx.auth.getUserSessionOrNoAuth()
    const ids = await ctx.services.readDb.brands.listAllIdsByOrganizations(user.memberships?.map(m => m.id) ?? [])
    const allbrandsResolved = await Promise.all(ids.map(id => ctx.services.webappCache.getBrand(id)))
    const allBrands = filterNonNull(allbrandsResolved)

    return allBrands
  });

export const loadOrganizationBrands = t.procedure
  .input(z.object({
    organizationId: z.string(),
  }))
  .query(async ({ input, ctx }) => {
    const { organizationId } = input
    ctx.services.webappCache.checkOrganization(ctx.auth, organizationId)
    return ctx.services.readDb.brands.listByOrganization(organizationId)
  })

export const runDataFill = t.procedure
  .input(z.object({
    brandId: z.string(),
    dataFill: z.enum(['none', 'today']).optional(),
  }))
  .mutation(async ({ input, ctx }) => {
    const { brandId, dataFill } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    return runDataFillController(ctx, brandId, dataFill)
  })

export const createBrand = t.procedure
  .input(z.object({
    organizationId: z.string(),
    name: z.string(),
    imageUri: z.string().nullable().optional(),
    domain: z.string().nullable().optional(),
    currentSnapshotDate: z.string().nullable().optional(),
  }))
  .mutation(async ({ input, ctx }) => {
    const { organizationId, name, imageUri, domain, currentSnapshotDate } = input
    ctx.services.webappCache.checkOrganization(ctx.auth, organizationId)
    return ctx.services.db.brands.create({
      organizationId,
      name,
      imageUri,
      domain: domain ? cleanDomain(domain) : null,
      currentSnapshotDate,
    })
  })

export const updateBrandUrlAndRefreshMetadata = t.procedure
  .input(z.object({
    brandId: z.string(),
    url: z.string(),
  }))
  .mutation(async ({ input, ctx }) => {
    const { brandId } = input
    const url = cleanDomain(input.url)
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    const existing = await ctx.services.db.brands.loadById(brandId)
    let imageUri = existing.imageUri
    let name = existing.name
    try {
      const meta = await getMetaFromUrl(url.trim())
      imageUri = meta?.icon || ''
      if (!name || name.trim() === '' || name.trim() === 'My Brand') {
        name = meta.title || ''
      }
    } catch (e) {
      console.error(e)
    }
    await ctx.services.db.brands.update(brandId, { domain: url, imageUri, name })
    await ctx.services.webappCache.reloadBrand(brandId)
    return true
  })

export const updateBrand = t.procedure
  .input(z.object({
    brandId: z.string(),
    name: z.string(),
    imageUri: z.string().nullable().optional(),
    domain: z.string().nullable().optional(),
    currentSnapshotDate: z.string().nullable().optional(),
  }))
  .mutation(async ({ input, ctx }) => {
    const { brandId, name, imageUri: inputImageUri, domain, currentSnapshotDate } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)

    let domainToSave = domain ? cleanDomain(domain) : null
    let imageUri = inputImageUri
    if (!imageUri && domainToSave) {
      const meta = await getMetaFromUrl(domainToSave)
      imageUri = meta?.icon || ''
    }
    const ret = ctx.services.db.brands.update(brandId, { name, imageUri, domain: domainToSave, currentSnapshotDate })
    await ctx.services.webappCache.reloadBrand(brandId)
    return ret
  })

export const deleteBrand = t.procedure
  .input(z.object({
    brandId: z.string(),
  }))
  .mutation(async ({ input, ctx }) => {
    const { brandId } = input
    ctx.services.webappCache.checkBrand(ctx.auth, brandId)
    return ctx.services.webappCache.deleteBrand(brandId)
  })