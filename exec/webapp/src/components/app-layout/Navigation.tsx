import { useMemo, Suspense } from 'react'
import { NavLink as RemixNavLink, useParams, Await } from 'react-router'
import dedent from 'dedent'
import { styled } from '@chatrank/styled'
import { SiGoogle } from '@icons-pack/react-simple-icons'
import clsx from 'clsx'
import { SidebarMainDropdownLoading, SidebarMainDropdown } from './SidebarMainDropdown'
import {
  MultiplePages,
  Hashtag,
  InputSearch,
  EditPencil,
  HomeSimple,
  CursorPointer,
  StarHalfDashed,
  RssFeedTag,
  Lifebelt,
  Settings,
  City,
  TextBox,
  Scanning,
  TransitionLeft,
  PageSearch,
  Heart,
} from 'iconoir-react';
import { useClientConfig, useOrganizations, useBrandAndOrganization, useMe } from '@/services/session/useSession'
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

const sections = (brandId: string): AppSection[] => [
  {
    title: 'Brand',
    links: [
      {
        exact: true,
        to: `/b/${brandId}`,
        prefix: <HomeSimple className="w-4 h-4" />,
        title: 'Overview',
        status: ReleaseStatus.Available,
      },
    ]
  },
  {
    title: 'Ranking',
    links: [
      {
        to: `/b/${brandId}/topics`,
        prefix: <Hashtag className="w-4 h-4" />,
        title: 'Topics',
        status: ReleaseStatus.Available,
      },
      {
        to: `/b/${brandId}/prompts`,
        prefix: <InputSearch className="w-4 h-4" />,
        title: 'Prompts',
        status: ReleaseStatus.Available,
      },
    ]
  },
  {
    title: 'Content Authoring',
    links: [
      {
        to: `/b/${brandId}/posts`,
        prefix: <EditPencil className="w-4 h-4" />,
        title: 'Create Content',
        status: ReleaseStatus.ComingSoon,
      },
      {
        to: `/b/${brandId}/templates`,
        prefix: <MultiplePages className="w-4 h-4" />,
        title: 'Templates',
        status: ReleaseStatus.Available,
      },
      {
        to: `/b/${brandId}/google-snippets`,
        prefix: <SiGoogle className="w-3 h-3 mx-0.5" />,
        title: 'Google Snippets',
        status: ReleaseStatus.ComingSoon,
      },
    ]
  },
  {
    title: 'Research & Reputation',
    links: [
      {
        to: `/b/${brandId}/brand-qualities`,
        prefix: <StarHalfDashed className="w-4 h-4" />,
        title: 'Brand Qualities',
        status: ReleaseStatus.ComingSoon,
      },
      {
        to: `/b/${brandId}/competitors`,
        prefix: <TransitionLeft className="w-4 h-4" />,
        title: 'Competitor Comparisons',
        status: ReleaseStatus.ComingSoon,
      },
      {
        to: `/b/${brandId}/site-brand-audit`,
        prefix: <PageSearch className="w-4 h-4" />,
        title: 'Site Brand Audit',
        status: ReleaseStatus.ComingSoon,
      },
    ]
  },      
  {
    title: 'Tracking',
    links: [
      {
        to: `/b/${brandId}/newsroom`,
        prefix: <RssFeedTag className="w-4 h-4" />,
        title: 'Newsroom',
        status: ReleaseStatus.Available,
      },
      {
        to: `/b/${brandId}/competitors`,
        prefix: <City className="w-4 h-4" />,
        title: 'Competitors',
        status: ReleaseStatus.ComingSoon,
      },
      {
        to: `/b/${brandId}/engagement`,
        prefix: <CursorPointer className="w-4 h-4" />,
        title: 'Engagement',
        status: ReleaseStatus.Experimental,
      },
    ]
  },
  {
    title: 'Site Optimization',
    links: [
      {
        to: `/b/${brandId}/llm-txt`,
        prefix: <TextBox className="w-4 h-4" />,
        title: 'LLM.txt',
        status: ReleaseStatus.Available,
      },
      {
        to: `/b/${brandId}/site-scraper`,
        prefix: <Scanning className="w-4 h-4 rotate-90" />,
        title: 'Site Scraper',
        status: ReleaseStatus.Available,
      },
      {
        to: `/b/${brandId}/site-health`,
        prefix: <Heart className="w-4 h-4" />,
        title: 'Site Health',
        status: ReleaseStatus.ComingSoon,
      },
    ]
  },
]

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
  const { brandId } = useParams()
  const memberOrganizations = useOrganizations()
  const { brand } = useBrandAndOrganization()
  const user = useMe()
  const config = useClientConfig()
  const enableDevFeatures = config.tier === 'development' || user.email.endsWith('@chatrank.ai')
  const sidebarSections = useMemo(() => {
    return sections(brandId ?? '').map(section => ({
      ...section,
      links: section.links.filter(link => enableDevFeatures || link.status === ReleaseStatus.Available)
    })).filter(section => section.links.length > 0)
  }, [enableDevFeatures, brandId])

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
      <Suspense
        fallback={<SidebarMainDropdownLoading brand={brand} />}
      >
        <Await resolve={memberOrganizations}>
          {memberOrganizations => (
            <SidebarMainDropdown
              memberOrganizations={memberOrganizations}
              brand={brand}
              user={user}
            />
          )}
        </Await>
      </Suspense>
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
          <NavLink
            to={`/b/${brandId}/settings`}
            prefix={<Settings className="w-4 h-4" />}
          >
            Settings
          </NavLink>
          <EmailLink
            href={`mailto:hi@chatrank.ai?subject=${supportEmail.subject}&body=${supportEmail.body}`} 
            target="_blank" 
            rel="noopener noreferrer"
          >
            <Lifebelt className="w-4 h-4" />
            Contact Support 
          </EmailLink>
          <div className="text-xs font-regular px-3 text-left pt-6">{brand.currentSnapshotDate ? `Updated ${brand.currentSnapshotDate}` : `No data loaded for brand`}</div>
        </NavSection>
      </Nav>
    </GlobalMenu>
  )
}
