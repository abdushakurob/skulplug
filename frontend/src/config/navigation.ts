export const SECTION_IDS = {
  pillars: 'pillars',
  offline: 'offline',
  audiences: 'audiences',
  faq: 'faq',
} as const

export interface NavLink {
  label: string
  href: string
}

export const NAV_LINKS: NavLink[] = [
  { label: 'Marketplace', href: `#${SECTION_IDS.pillars}` },
  { label: 'Services', href: `#${SECTION_IDS.pillars}` },
  { label: 'Payments', href: `#${SECTION_IDS.offline}` },
  { label: 'For businesses', href: `#${SECTION_IDS.audiences}` },
  { label: 'FAQ', href: `#${SECTION_IDS.faq}` },
]

export const NAV_ACTIONS: { signIn: NavLink; cta: NavLink } = {
  signIn: { label: 'Sign in', href: '/signin' },
  cta: { label: 'Get started', href: '/signup' },
}