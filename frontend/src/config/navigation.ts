export const SECTION_IDS = {
  hero: 'hero',
  trust: 'trust',
  pillars: 'pillars',
  howItWorks: 'how-it-works',
  offline: 'offline',
  audiences: 'audiences',
  categories: 'categories',
  faq: 'faq',
  finalCta: 'get-started',
} as const

export interface NavLink {
  label: string
  href: string
  primary?: boolean
}

export const NAV_LINKS: NavLink[] = [
  { label: 'Overview', href: `#${SECTION_IDS.hero}` },
  { label: 'Why SkulPlug', href: `#${SECTION_IDS.trust}` },
  { label: 'Marketplace', href: `#${SECTION_IDS.pillars}`, primary: true },
  { label: 'How it works', href: `#${SECTION_IDS.howItWorks}`, primary: true },
  { label: 'Payments', href: `#${SECTION_IDS.offline}`, primary: true },
  { label: 'Students & businesses', href: `#${SECTION_IDS.audiences}` },
  { label: 'Categories', href: `#${SECTION_IDS.categories}` },
  { label: 'FAQ', href: `#${SECTION_IDS.faq}`, primary: true },
  { label: 'Start here', href: `#${SECTION_IDS.finalCta}` },
]

export const PRIMARY_NAV_LINKS = NAV_LINKS.filter((link) => link.primary)
export const MORE_NAV_LINKS = NAV_LINKS.filter((link) => !link.primary)

export const NAV_ACTIONS: { signIn: NavLink; cta: NavLink } = {
  signIn: { label: 'Sign in', href: '/signin' },
  cta: { label: 'Get started', href: '/signup' },
}