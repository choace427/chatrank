import { z } from 'zod'
import type { Database } from '@chatrank/db'
import { ReadThroughCache } from './ReadThroughCache'
import { CachedBrand, CachedOrganization, CachedUser, CachedOtherBrandMetadata } from './webappCacheInterface'
import { loadLLMsTxt } from '../controllers/llm-txt/loadLLMsTxt'
import { loadOtherBrandMetadata } from '../controllers/metadata/loadOtherBrandFromString'
import type { AbstractAI } from '@chatrank/prompts'
import { Tavily } from '@chatrank/integrations'

export { CachedBrand, CachedOrganization, CachedUser, CachedOtherBrandMetadata }

const keys = {
  brand: (brandId: string) => `brand/${brandId}`,
  organization: (organizationId: string) => `organization/${organizationId}`,
  user: (userId: string) => `user/${userId}`,
  llmTxt: (brandId: string) => `llm-txt/${brandId}`,
  prompt: (brandId: string, promptId: string) => `prompt/${brandId}/${promptId}`,
  otherBrandMetadata: (name: string) => `other-brand-metadata/${name}`,
  otherBrandMetadataReferenceQuery: (name: string, referenceQuery: string, search: boolean) => `other-brand-metadata-reference-query/${name}/${referenceQuery}/${search ? 'true' : 'false'}`,
} as const

const versions = {
  Organization: '9',
  Brand: '3',
  User: '2',
  OtherBrandMetadata: '2',
  LlmTxt: '4',
  Prompt: '2',
}

type UserWithMemberships = { memberships?: { id: string; kind: string }[] }
type AuthForCheck = { getUserSessionOrNoAuth: () => UserWithMemberships }

export class ChatrankWebappCache extends ReadThroughCache {
  protected override namespace = 'chatrank-webapp-cache'

  public constructor(
    private db: Database,
    private writeDb: Database,
    cache: KVNamespace,
    private ai: AbstractAI,
    private tavily: Tavily,
  ) {
    super(cache)
  }

  private makeBrandLoader(brandId: string): () => Promise<CachedBrand | null> {
    return () => this.db.brands.loadById(brandId).then(brand => {
      if (!brand) return null
      return CachedBrand.parse(brand)
    })
  }

  private makeOrganizationLoader(organizationId: string): () => Promise<CachedOrganization | null> {
    return () => this.db.organizations.getById(organizationId).then(organization => {
      if (!organization) return null
      return CachedOrganization.parse(organization)
    })
  }

  private makeUserLoader(userId: string): () => Promise<CachedUser | null> {
    return () => this.db.users.getById(userId).then(user => {
      if (!user) return null
      return CachedUser.parse(user)
    })
  }

  private makeOtherBrandMetadataLoader(name: string): () => Promise<CachedOtherBrandMetadata> {
    return async () => loadOtherBrandMetadata(this.ai, name, true)
  }

  private makeOtherBrandMetadataReferenceQueryLoader(name: string, referenceQuery: string, search: boolean): () => Promise<CachedOtherBrandMetadata> {
    return async () => loadOtherBrandMetadata(this.ai, name, false, referenceQuery, search, this.tavily)
  }

  private makeLlmTxtLoader(brandId: string): () => Promise<string> {
    return () => loadLLMsTxt({ brandId, db: this.db })
  }

  public async getBrand(brandId: string): Promise<CachedBrand | null> {
    return this.readThrough(keys.brand(brandId), CachedBrand, this.makeBrandLoader(brandId), { version: versions.Brand })
  }

  public async deleteBrand(brandId: string): Promise<void> {
    await this.writeDb.brands.delete(brandId)
    await this.delete(keys.brand(brandId), { version: versions.Brand })
  }

  public async deletePrompt(brandId: string, promptId: string): Promise<void> {
    await this.writeDb.analytics.prompts.delete(promptId)
    await this.delete(keys.prompt(brandId, promptId), { version: versions.Prompt })
  }

  public async getBrandOr404(brandId: string): Promise<CachedBrand> {
    const brand = await this.getBrand(brandId)
    if (!brand) {
      throw new Response('Brand Not Found', { status: 404 })
    }
    return brand
  }

  public async getLlmTxt(brandId: string): Promise<string> {
    return this.readThroughNonNull(keys.llmTxt(brandId), z.string(), this.makeLlmTxtLoader(brandId), { ttlMilliseconds: 6 * 60 * 60 * 1_000, version: versions.LlmTxt })
  }

  public async reloadBrand(brandId: string): Promise<CachedBrand | null> {
    return this.update(keys.brand(brandId), CachedBrand, this.makeBrandLoader(brandId), { version: versions.Brand })
  }

  public async getOrganization(organizationId: string): Promise<CachedOrganization | null> {
    return this.readThrough(keys.organization(organizationId), CachedOrganization, this.makeOrganizationLoader(organizationId), { version: versions.Organization })
  }

  public async getOrganizationOr404(organizationId: string): Promise<CachedOrganization> {
    const organization = await this.getOrganization(organizationId)
    if (!organization) {
      throw new Response('Organization Not Found', { status: 404 })
    }
    return organization
  }

  public async checkOrgBrandOrThrow(
    auth: AuthForCheck,
    organizationId: string,
    brandId?: string,
  ): Promise<void> {
    const memberships = auth.getUserSessionOrNoAuth().memberships ?? []
    const organization = await this.getOrganizationOr404(organizationId)
    if (!organization || !memberships.some(m => m.id === organizationId)) {
      throw new Response('Unauthorized', { status: 401 })
    }

    if (brandId) {
      const brand = await this.getBrandOr404(brandId)
      if (brand.organizationId !== organizationId || !memberships.some(m => m.id === brand.organizationId)) {
        throw new Response('Unauthorized', { status: 401 })
      }
    }
  }

  public async checkBrand(auth: AuthForCheck, brandId: string): Promise<void> {
    const brand = await this.getBrandOr404(brandId)
    const organization = await this.getOrganizationOr404(brand.organizationId)
    const memberships = auth.getUserSessionOrNoAuth().memberships ?? []
    if (!organization || !memberships.some(m => m.id === brand.organizationId)) {
      throw new Response('Unauthorized', { status: 401 })
    }
  }

  public async checkOrganization(auth: AuthForCheck, organizationId: string): Promise<void> {
    const memberships = auth.getUserSessionOrNoAuth().memberships ?? []
    const organization = await this.getOrganizationOr404(organizationId)
    if (!organization || !memberships.some(m => (
      m.id === organizationId || m.id === organization.managedByAgencyId
    ))) {
      throw new Response('Unauthorized', { status: 401 })
    }
  }

  public async reloadOrganization(organizationId: string): Promise<CachedOrganization | null> {
    return this.update(keys.organization(organizationId), CachedOrganization, this.makeOrganizationLoader(organizationId), { version: versions.Organization })
  }

  public async getUser(userId: string): Promise<CachedUser | null> {
    return this.readThrough(keys.user(userId), CachedUser, this.makeUserLoader(userId), { version: versions.User })
  }

  public async reloadUser(userId: string): Promise<CachedUser | null> {
    return this.update(keys.user(userId), CachedUser, this.makeUserLoader(userId), { version: versions.User })
  }
  
  public async getUserBrandOrgOr404(userId: string, brandId?: string, organizationId?: string): Promise<{ user: CachedUser; brand: CachedBrand; organization: CachedOrganization }> {
    if (!brandId) {
      throw new Response('Brand ID is required', { status: 400 })
    }
    const userPromise = this.getUser(userId)
    const brandPromise = this.getBrandOr404(brandId)
    const organizationPromise = organizationId
      ? this.getOrganizationOr404(organizationId)
      : brandPromise.then(b => this.getOrganizationOr404(b.organizationId))
    const [user, brand, organization] = await Promise.all([userPromise, brandPromise, organizationPromise])
    if (!user) {
      throw new Response('User Not Found', { status: 404 })
    }
    return { user, brand, organization }
  }

  public async getOtherBrandMetadata(name: string): Promise<CachedOtherBrandMetadata | null> {
    return this.readThrough(keys.otherBrandMetadata(name), CachedOtherBrandMetadata, this.makeOtherBrandMetadataLoader(name), { version: versions.OtherBrandMetadata })
  }

  public async getOtherBrandMetadataReferenceQuery(
    name: string,
    referenceQuery: string,
    search: boolean = false
  ): Promise<CachedOtherBrandMetadata | null> {
    return this.readThrough(keys.otherBrandMetadataReferenceQuery(name, referenceQuery, search), CachedOtherBrandMetadata, this.makeOtherBrandMetadataReferenceQueryLoader(name, referenceQuery, search), { version: versions.OtherBrandMetadata })
  }
}
