export interface FooterLink {
  label: string
  href: string
}

export interface FooterColumn {
  title: string
  links: FooterLink[]
}

export const FOOTER_TAGLINE = 'The campus marketplace and payment network, built on Solana.'

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Product',
    links: [
      { label: 'Marketplace', href: '#pillars' },
      { label: 'Services', href: '#pillars' },
      { label: 'Payments', href: '#offline' },
      { label: 'Group bills', href: '#pillars' },
      { label: 'Offline pay', href: '#offline' },
    ],
  },
  {
    title: 'Businesses',
    links: [
      { label: 'Accept payments', href: '#audiences' },
      { label: 'Create charges', href: '#audiences' },
      { label: 'Orders', href: '#audiences' },
      { label: 'Sales history', href: '#audiences' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#' },
      { label: 'Contact', href: '#' },
      { label: 'Careers', href: '#' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms', href: '#' },
      { label: 'Privacy', href: '#' },
      { label: 'Security', href: '#' },
    ],
  },
]

export const FOOTER_LEGAL = {
  copyright: '© 2026 SkulPlug. All rights reserved.',
  network: 'Pilot running on Solana Devnet',
}
