import { Briefcase, ShoppingBag, Users, Wallet } from 'lucide-react'
import type { Pillar, PillarsHeader } from '../types'

export const PILLARS_HEADER: PillarsHeader = {
  badge: 'One account, everything campus',
  title: 'Everything you trade on campus, in one app',
  description:
    'Students and campus businesses share the same wallet and payment rails. Buy, sell, hire, and split, without switching apps.',
}

export const PILLARS: Pillar[] = [
  {
    id: 'marketplace',
    tone: 'market',
    icon: ShoppingBag,
    previews: ['Engineering Maths, 7th ed · 12 USDC', 'Mini fridge · 40 USDC'],
    label: 'Products',
    title: 'Campus marketplace',
    description: 'Buy and sell textbooks, dorm gear, and gadgets with students and campus stores near you.',
    cta: { label: 'Browse listings', href: '#' },
  },
  {
    id: 'services',
    tone: 'services',
    icon: Briefcase,
    previews: ['Logo design · from 15 USDC', 'Typing & printing · 2 USDC'],
    label: 'Gigs & services',
    title: 'Student services',
    description: 'Offer your skills or hire someone. Payment sits in escrow until you confirm the work is done.',
    cta: { label: 'Find a service', href: '#' },
  },
  {
    id: 'payments',
    tone: 'payments',
    icon: Wallet,
    previews: ['Sent 8.50 USDC to @kemi', 'Scan to pay · Campus Café'],
    label: 'Payments',
    title: 'Instant payments',
    description: 'Send by username or QR, charge customers, and track every transaction status in one place.',
    cta: { label: 'How payments work', href: '#' },
  },
  {
    id: 'groups',
    tone: 'groups',
    icon: Users,
    previews: ['Room 204 light bill · 3 of 4 paid', 'Your share · 6.25 USDC'],
    label: 'Group bills',
    title: 'Split bills',
    description: 'Split equally or by item. Everyone approves their own share, and nobody can spend for you.',
    cta: { label: 'Start a split', href: '#' },
  },
]