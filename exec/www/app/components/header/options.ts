type NavLinkOption = {
  kind: 'link',
  title: string,
  href: string,
  external?: boolean
  mobileOnly?: boolean
}

type NavHoverMenu = {
  kind: 'hover-menu',
  title: string,
  mobileOnly?: boolean
}

type NavOption = NavLinkOption | NavHoverMenu


export const navOptions: NavOption[] = [
  // { kind: 'hover-menu', title: 'Products' },
  // { kind: 'hover-menu', title: 'Solutions' },
  // { kind: 'hover-menu', title: 'Resources' },
  // { kind: 'hover-menu', title: 'Customers' },
  { kind: 'link', title: 'Blog', href: '/blog' },
  // { kind: 'link', title: 'Guides', href: '/guides' },
  { kind: 'link', title: 'Free Report', href: '/reports/landing/prompt-ranking' },
  { kind: 'link', title: 'Agencies', href: '/solutions/agencies' },
  { kind: 'link', title: 'Pricing', href: '/pricing' },
  { kind: 'link', title: 'Login', href: '/login', mobileOnly: true}

  // { kind: 'link', title: 'Team', href: '/team' }
]
