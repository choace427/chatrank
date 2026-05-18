
import { NavLink, Outlet } from 'react-router'
import { Card } from '@chatrank/ui-kit'
import { clsx } from 'clsx'
import { useMemo } from 'react'
import { useBrandAndOrganization, useBrands } from '@/services/session/useSession'
import { useFlagEnabled } from '~/util/useFlagEnabled'

export const SettingsNav = () => {
  const { brand, organization } = useBrandAndOrganization()
  const allBrands = useBrands()

  const aiContextEnabled = useFlagEnabled('aiContextSettings')
  const integrationsEnabled = useFlagEnabled('integrationsSettings')

  const links = useMemo(() => {

    const brandBody = allBrands.filter(b => b.organizationId === organization.id).map(b => ({
      label: `${b.name} (Brand)`,
      links: [
        {
          label: 'General',
          to: `/b/${b.id}/settings`,
        },
        {
          label: 'Integrations',
          to: `/b/${b.id}/settings/integrations`,
          hidden: !integrationsEnabled,
        },
        {
          label: 'AI Context',
          to: `/b/${b.id}/settings/ai-context`,
          hidden: !aiContextEnabled,
        },
      ],
    }))
    return [
      ...(allBrands.length === 1 ? [
        {
          label: 'Brand',
          links: brandBody[0].links,
        }
      ] : brandBody),
      // ...allBrands.map(b => ({
      //   label: b.name,
      //   links: [
      //     {
      //       label: 'Brand Settings',
      //       to: `/b/${b.id}/settings`,
      //     },
      //     {
      //       label: 'AI Context',
      //       to: `/b/${b.id}/settings/ai-context`,
      //     },
      //   ],
      // })),
      {
        label: 'Organization',
        links: [
          {
            label: 'Switch Organization',
            to: '/orgs'
          },
          {
            label: 'Users',
            to: `/b/${brand.id}/settings/users`
          },
          {
            label: 'Billing',
            to: `/b/${brand.id}/settings/billing`
          }
        ]
      },
    ]
  }, [allBrands, organization.id, brand.id, aiContextEnabled, integrationsEnabled])

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <Card padding="xl">
        <div className="flex gap-8">
          {/* Left Navigation Column */}
          <div className="w-48 flex-none">
            <div className="space-y-6">
              {links.map((section) => (
                <div key={section.label}>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">{section.label}</h3>
                  <nav className="space-y-1">
                    {section.links.filter(link => !link.hidden).map((link) => (
                      <NavLink
                        key={link.label}
                        end
                        to={link.to}
                        className={(props) => clsx('block px-3 py-2 text-sm rounded-md', {
                          'bg-orange-500 text-white': props.isActive,
                          'text-gray-700 hover:bg-gray-100': !props.isActive
                        })}
                      >
                        {link.label}
                      </NavLink>
                    ))}
                  </nav>
                </div>
              ))}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            <Outlet />
          </div>
        </div>
      </Card>
    </div>
  )
}
