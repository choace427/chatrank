import { useMemo } from 'react'
import { NavLink as RemixNavLink, useParams } from 'react-router'
import dedent from 'dedent'
import { styled } from '@chatrank/styled'
import clsx from 'clsx'
import {
  Lifebelt,
  Group,
} from 'iconoir-react';
import { useClientConfig, useMe } from '@/services/session/useSession'
import { GlobalMenu } from './GlobalMenu'

const Nav = styled.nav('flex-1 px-4 py-6 flex flex-col gap-6')
const NavSection = styled.div('space-y-1')
const SideNavGap = styled.div('shrink-1 grow-1 border-b border-gray-200 h-full')
const NavSectionTitle = styled.div('text-xs px-3 text-gray-500 uppercase font-semibold whitespace-nowrap')
const ComingSoonBadgeRaw = styled.div('px-3 py-0.25 text-[8px] text-white font-semibold bg-sky-500 rounded-full whitespace-nowrap')
const ComingSoonBadge = () => <ComingSoonBadgeRaw>Coming Soon</ComingSoonBadgeRaw>
const ExperimentalBadge = () => <ComingSoonBadgeRaw>Experimental</ComingSoonBadgeRaw>

const EmailLink = styled.a('flex flex-row items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-orange-200 text-gray-700 font-medium')

enum ReleaseStatus { ComingSoon = 'coming-soon', Experimental = 'experimental', Available = 'available' }

type AppLink = {
  to: string
  prefix: React.ReactNode
  title: string
  status: ReleaseStatus
  exact?: boolean
}
type AppSection = {
  title: string
  links: AppLink[]
}

const sections = (organizationId: string): AppSection[] => [
  {
    title: 'Home',
    links: [
      {
        to: `/a/${organizationId}`,
        prefix: <Group className="w-4 h-4" />,
        title: 'Clients',
        status: ReleaseStatus.Available,
      },
    ]
  },
]

// client list: create leads
// - user management
// - pre-sale:
//    - reports
//
// general:
// - branding (cobranding, white label)
// - billing
// - support
// - templates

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

export function Navigation() {
  const { organizationId } = useParams()
  const user = useMe()
  const config = useClientConfig()
  const enableDevFeatures = config.tier === 'development' || user.email.endsWith('@chatrank.ai')
  const sidebarSections = useMemo(() => {
    return sections(organizationId ?? '').map(section => ({
      ...section,
      links: section.links.filter(link => enableDevFeatures || link.status === ReleaseStatus.Available)
    })).filter(section => section.links.length > 0)
  }, [enableDevFeatures, organizationId])

  const supportEmail = useMemo(() => ({
    subject: encodeURIComponent('Support Request'),
    body: encodeURIComponent(dedent`
      Hi ChatRank Team,
      I am interested in getting support.
    
      Thank you,
    `),
  }), [])

  return (
    <GlobalMenu>
      <Nav>
        {sidebarSections.map((section, i) => (
          <NavSection key={section.title} className={i === 0 ? 'mt-1' : ''}>
            <NavSectionTitle>{section.title}</NavSectionTitle>
            {section.links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                prefix={link.prefix}
                exact={'exact' in link ? link.exact : false}
                suffix={{
                  [ReleaseStatus.ComingSoon]: <ComingSoonBadge />,
                  [ReleaseStatus.Experimental]: <ExperimentalBadge />,
                  [ReleaseStatus.Available]: null
                }[link.status]}
              >
                {link.title}
              </NavLink>
            ))}
          </NavSection>
        ))}
        <SideNavGap />
        <NavSection>
          <EmailLink
            href={`mailto:hi@chatrank.ai?subject=${supportEmail.subject}&body=${supportEmail.body}`} 
            target="_blank" 
            rel="noopener noreferrer"
          >
            <Lifebelt className="w-4 h-4" />
            Contact Support 
          </EmailLink>
        </NavSection>
      </Nav>
    </GlobalMenu>
  )
}
