import { SECTION_IDS } from '@/config/navigation'
import type { HeroContent } from '../types'

export const HERO: HeroContent = {
  badge: 'Built on Solana · Made for campus',
  title: { before: 'Buy, sell, and ', highlight: 'get paid', after: ' on campus.' },
  description:
    'SkulPlug is the student marketplace for textbooks, dorm gear, gadgets, and campus gigs. Pay in SOL or USDC, split bills with friends, and keep every deal safe with escrow.',
  primaryCta: { label: 'Explore the marketplace', href: `#${SECTION_IDS.pillars}` },
  secondaryCta: { label: 'List an item', href: '/signup' },
  proof: ['Low fees on Solana', 'Escrow-protected deals', 'Built for weak Wi-Fi'],
}