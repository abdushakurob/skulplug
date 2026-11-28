import { ArrowDownLeft, ArrowUpRight, Check, QrCode, Users, WifiOff } from 'lucide-react'
import type { PhoneContent, ToastItem } from '../types'

export const PHONE: PhoneContent = {
  statusBar: { time: '9:41', network: 'Devnet' },
  greeting: 'Good afternoon',
  userName: 'Tolu Adebayo',
  balance: {
    label: 'Available balance',
    amount: '125.00',
    currency: 'USDC',
    reserved: '20.00 reserved for offline pay',
  },
  quickActions: [
    { id: 'send', label: 'Send', icon: ArrowUpRight },
    { id: 'scan', label: 'Scan', icon: QrCode },
    { id: 'receive', label: 'Receive', icon: ArrowDownLeft },
    { id: 'split', label: 'Split', icon: Users },
  ],
  explore: {
    title: 'Explore campus',
    seeAll: 'See all',
    chips: ['Products', 'Services', 'Businesses'],
    activeChip: 0,
  },
  activityTitle: 'Recent activity',
  activity: [
    {
      id: 'received',
      icon: ArrowDownLeft,
      tone: 'success',
      title: 'Payment received',
      meta: 'from @dami_o · 2m ago',
      amount: { value: '+25.00', positive: true },
    },
    {
      id: 'group',
      icon: Users,
      tone: 'brand',
      title: 'Group contribution',
      meta: 'Jollof night · 4 people',
      amount: { value: '-10.00', positive: false },
    },
    {
      id: 'offline',
      icon: WifiOff,
      tone: 'pending',
      title: 'Offline payment',
      meta: 'Campus Prints · awaiting sync',
      status: 'Pending',
    },
  ],
}

export const TOASTS: ToastItem[] = [
  {
    id: 'escrow',
    icon: Check,
    tone: 'success',
    title: 'Escrow released',
    description: '45.00 USDC to @ada_designs',
    placement: 'left-0 top-10 sm:-left-2.5',
  },
  {
    id: 'bill',
    icon: Users,
    tone: 'brand',
    title: 'Bill settled',
    description: 'Hostel light bill · 4 of 4 paid',
    placement: 'left-1/2 top-[600px] -translate-x-1/2 sm:left-[300px] sm:top-[560px] sm:translate-x-0',
  },
]