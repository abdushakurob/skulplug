import { SECTION_IDS } from '@/config/navigation'
import type { AudienceData, AudiencesHeader } from '../types'

export const AUDIENCES_HEADER: AudiencesHeader = {
  id: SECTION_IDS.audiences,
  badge: 'Students and businesses',
  title: 'Built for both sides of the counter',
  description:
    'One account can buy and sell. Businesses get extra tools for charging customers and managing orders.',
}

export const AUDIENCES: AudienceData[] = [
  {
    id: 'students',
    tone: 'light',
    badge: 'For students',
    title: 'Your campus side hustle, sorted.',
    bullets: [
      'Buy and sell with classmates near you',
      'Offer skills like design, typing, and web dev',
      'Split hostel bills and group dinners fairly',
      'Explore freely before you fund your wallet',
    ],
    cta: { label: 'Join as a student', href: '/signup' },
  },
  {
    id: 'businesses',
    tone: 'dark',
    badge: 'For campus businesses',
    title: 'Get paid at the counter, online or not.',
    bullets: [
      'Accept QR payments from any student',
      'Create charges and payment requests',
      'Manage orders and service requests',
      'Track sales and pending offline payments',
    ],
    stats: [
      { label: "Today's sales", value: '250.00 USDC' },
      { label: 'Transactions', value: '18' },
      { label: 'Pending offline', value: '2' },
    ],
    cta: { label: 'Register your business', href: '/signup' },
  },
]