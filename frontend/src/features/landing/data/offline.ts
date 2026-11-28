import { Lock, Printer, QrCode, RefreshCw, WifiOff } from 'lucide-react'
import { SECTION_IDS } from '@/config/navigation'
import type { OfflineContent } from '../types'

export const OFFLINE: OfflineContent = {
  id: SECTION_IDS.offline,
  badge: 'Offline-aware payments',
  title: 'Pay even when the Wi-Fi drops.',
  description:
    'Reserve a little balance while you are online. At the canteen or print shop, pay with a QR scan. The merchant verifies it on the spot, and it settles on Solana once a phone reconnects.',
  steps: [
    {
      id: 'reserve',
      icon: Lock,
      title: 'Reserve while online',
      description: 'Set aside funds for offline use, bound to a merchant with an expiry.',
    },
    {
      id: 'authorize',
      icon: QrCode,
      title: 'Scan and authorize offline',
      description: 'Sign the payment on your phone. The merchant stores and verifies it locally.',
    },
    {
      id: 'settle',
      icon: RefreshCw,
      title: 'Settle when back online',
      description: 'The authorization is submitted to Solana and checked for replays.',
    },
  ],
  cta: { label: 'Learn how offline pay works', href: '#' },
  card: {
    merchant: { icon: Printer, name: 'Campus Prints', detail: '20 pages, colour', amount: '3.00 USDC' },
    details: [
      { label: 'Authorization ID', value: '#A7F3…9C2E' },
      { label: 'Reserved for', value: 'Campus Prints' },
      { label: 'Expires', value: 'in 23h 41m' },
      { label: 'Connection', value: 'Offline', icon: WifiOff, tone: 'pending' },
    ],
    // Rule from the PRD: offline authorizations stay "pending" until Solana confirms.
    timeline: [
      {
        id: 'authorized',
        status: 'done',
        title: 'Authorized offline',
        description: 'Verified on merchant device · 12:04',
      },
      {
        id: 'awaiting',
        status: 'pending',
        title: 'Awaiting settlement',
        badge: 'Pending',
        description: 'Will submit automatically when online',
      },
      {
        id: 'confirmed',
        status: 'upcoming',
        title: 'Confirmed on Solana',
        description: 'Final. Funds move to the merchant',
      },
    ],
    note: 'SkulPlug never shows an offline authorization as paid until Solana confirms it.',
  },
}