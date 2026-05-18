import { useCallback, useMemo } from 'react'
import { NavLink as RemixNavLink, useNavigate } from 'react-router'
import dedent from 'dedent'
import { styled } from '@chatrank/styled'
import { Menu, Icons } from '@chatrank/ui-kit'
import clsx from 'clsx'
import { CachedBrand, CachedUser } from '@chatrank/api'
import {
  NavArrowDown,
  Plus,
  Sparks,
  LogOut,
  Packages,
} from 'iconoir-react'
import type { CachedOrganization } from '@chatrank/api'
import { useBrands, useOrganizations, useBrandAndOrganization, useClientConfig } from '~/services/session/useSession'
import { capabilities, toPlan } from '@chatrank/pricing'
import { useTrpc } from '@/infra/trpc'

const OrgName = styled.div('px-4 pb-1 pt-6')


export const NavLink = (props: { exact?: boolean, to: string, children: React.ReactNode, prefix?: React.ReactNode, suffix?: React.ReactNode, disabled?: boolean }) => {
  const bodySection = (
    <>
      {props.prefix && <span className={clsx('shrink-0 grow-0', props.disabled && 'opacity-50')}>{props.prefix}</span>}
      <span className={clsx('grow shrink overflow-hidden whitespace-nowrap text-ellipsis', props.disabled && 'opacity-50')}>{props.children}</span>
      {props.suffix && <span className="shrink-0 grow-0 hidden group-hover:block overflow-hidden">{props.suffix}</span>}
    </>
  )
  if (props.disabled) {
    return (
      <div
        className={`cursor-not-allowed relative group flex flex-row items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-orange-200 text-gray-700 font-medium whitespace-nowrap`}
      >
        {bodySection}
      </div>
    )
  }
  return (
    <RemixNavLink
      end={props.exact}
      to={props.to}
      className={({ isActive }) =>
        `relative group flex flex-row items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-orange-200 text-gray-700 font-medium whitespace-nowrap ${
          isActive ? 'bg-orange-500 hover:bg-orange-500 text-white shadow-sm shadow-orange-500' : ''
        }`
      }
    >
      {bodySection}
    </RemixNavLink>
  )
}

interface Props {
  memberOrganizations: CachedOrganization[]
  user: CachedUser
  brand: CachedBrand
}

export const SidebarMainDropdownLoading = (props: Pick<Props, 'brand'>) => {
  const { brand } = props
  return (
    <OrgName>
      <Menu
        trigger={(
          <Menu.ButtonTrigger
            variant="tertiary"
            size="lg"
            className="w-full"
            icon={<NavArrowDown className="w-4 h-4" />}
          >
            {brand && (
              <div className="flex items-center text-left font-medium text-md">
                {brand.imageUri && <img src={brand.imageUri} alt="" className="w-5 h-5 mr-2 rounded-sm" />}
                {brand.name}
              </div>
            )}
          </Menu.ButtonTrigger>
        )}
      >
        <Menu.Body>
          <Icons.LoadingSpinner />
        </Menu.Body>
      </Menu>
    </OrgName>
  )
}

export const SidebarMainDropdown = ({ memberOrganizations, user }: Props) => {
  const brands = useBrands()
  const trpc = useTrpc()
  const { brand, reloadBrands } = useBrandAndOrganization()
  const organizations = useOrganizations()
  const clientConfig = useClientConfig()
  const countOrgs = organizations.length ?? 0
  const isMultiOrg = countOrgs > 1
  const createBrandMutation = trpc.brands.createBrand.useMutation()
  const memberLimits = useMemo(() => {
    const limitsByOrg = new Map<string, { limit: number, count: number, limitReached: boolean }>()
    for (const org of memberOrganizations) {
      limitsByOrg.set(org.id, { limit: capabilities.getBrandLimit(toPlan(org.plan)), count: 0, limitReached: false })
    }
    for (const brand of brands) {
      const orgId = brand.organizationId
      if (limitsByOrg.has(orgId)) {
        const limits = limitsByOrg.get(orgId)!
        limits.count++
        limits.limitReached = limits.count >= limits.limit
      }
    }
    return limitsByOrg
  }, [memberOrganizations, brands])
  const navigate = useNavigate()
  const handleCreateBrand = useCallback(async (organizationId: string) => {
    const brand = await createBrandMutation.mutateAsync({ name: 'New Brand', organizationId })
    await reloadBrands()
    navigate(`/b/${brand.id}`)
  }, [createBrandMutation, reloadBrands, navigate])
  const upgradeEmail = useMemo(() => ({
    subject: encodeURIComponent('Request to Upgrade Brand Limit'),
    body: encodeURIComponent(dedent`
      Hi ChatRank Team,
      I am interested in upgrading my account to add more brands.
    
      Could you please provide me with more information about upgrading my plan?
    
      Thank you,
    
      ${user.name}
    `),
  }), [user.name])

  const brandsByOrg = useMemo(() => {
    const map = new Map<string, CachedBrand[]>()
    const orgLookup = new Map<string, CachedOrganization>()
    memberOrganizations.forEach(org => orgLookup.set(org.id, org))
    brands.forEach(brand => {
      const orgId = brand.organizationId
      const brands = map.get(orgId) ?? []
      brands.push(brand)
      map.set(orgId, brands)
    })
    return Array.from(map.entries())
      .map(([orgId, brands]) => ({ org: orgLookup.get(orgId)!, brands }))
      .filter(({ org }) => org)
  }, [brands, memberOrganizations])

  return (
    <OrgName>
      <Menu
        trigger={(
          <Menu.ButtonTrigger
            variant="tertiary"
            size="lg"
            className="w-full"
            icon={<NavArrowDown className="w-4 h-4" />}
          >
            {brand && (
              <div className="flex items-center text-left font-medium text-md">
                {brand.imageUri && <img src={brand.imageUri} alt="" className="w-5 h-5 mr-2 rounded-sm" />}
                {brand.name}
              </div>
            )}
          </Menu.ButtonTrigger>
        )}
      >
        <Menu.Body>
          <Menu.Label>{isMultiOrg ? 'Organizations' : 'Brands'}</Menu.Label>
          {isMultiOrg && brandsByOrg.map(({ org, brands }) => {
            if (org.isAgency) {
              return (
                <Menu.Item asChild key={org.id}>
                  <NavLink
                    to={`/a/${org.id}`}
                  >
                    <div className="flex items-center">
                      {`${org.name} (Agency)`}
                    </div>
                  </NavLink>
                </Menu.Item>
              )
            }

            return (
              <Menu.SubItem
                key={org.id}
                trigger={org.name}
                active={org.id === brand?.organizationId}
              >
                <Menu.Label>Brands</Menu.Label>
                {brands.map((brand) => (
                  <Menu.Item asChild key={brand.id}>
                    <NavLink
                      to={`/b/${brand.id}`}
                    >
                      <div className="flex items-center w-[10em]">
                        {brand.imageUri && <img src={brand.imageUri} alt="" className="w-4 h-4 mr-2" />}
                        {brand.name}
                      </div>
                    </NavLink>
                  </Menu.Item>
                ))}
                <Menu.Item onClick={() => handleCreateBrand(org.id)} disabled={memberLimits.get(org.id)?.limitReached}>
                  Add a Brand
                  <Plus className="w-4 h-4" />
                </Menu.Item>
                {memberLimits.get(org.id)?.limitReached && (
                  <Menu.Item asChild>
                    <a 
                      href={`mailto:hi@chatrank.ai?subject=${upgradeEmail.subject}&body=${upgradeEmail.body}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      Upgrade for more brands
                      <Sparks className="w-4 h-4" />
                    </a>
                  </Menu.Item>
                )}
              </Menu.SubItem>
            )
          })}
          {!isMultiOrg && brands?.map((brand) => (
            <Menu.Item asChild key={brand.id}>
              <NavLink
                to={`/b/${brand.id}`}
              >
                <div className="flex items-center">
                  {brand.imageUri && <img src={brand.imageUri} alt="" className="w-4 h-4 mr-2" />}
                  {brand.name}
                </div>
              </NavLink>
            </Menu.Item>
          ))}
          {!isMultiOrg && (
            <Menu.Item onClick={() => handleCreateBrand(brand.organizationId)} disabled={memberLimits.get(brand.organizationId)?.limitReached}>
              Add a Brand
              <Plus className="w-4 h-4" />
            </Menu.Item>
          )}
          {!isMultiOrg && memberLimits.get(brand.organizationId)?.limitReached && (
            <Menu.Item asChild>
              <a 
                href={`mailto:hi@chatrank.ai?subject=${upgradeEmail.subject}&body=${upgradeEmail.body}`} 
                target="_blank" 
                rel="noopener noreferrer"
              >
                Upgrade for more brands
                <Sparks className="w-4 h-4" />
              </a>
            </Menu.Item>
          )}
          <Menu.Item asChild>
            <a 
              href="/orgs"
            >
              Manage Organizations
              <Packages className="w-4 h-4" />
            </a>
          </Menu.Item>
          <Menu.Item asChild>
            <a 
              href={clientConfig.APIUrl + '/logout'}
            >
              Logout
              <LogOut className="w-4 h-4" />
            </a>
          </Menu.Item>
        </Menu.Body>
      </Menu>
    </OrgName>
  )
}
