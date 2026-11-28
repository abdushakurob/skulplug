import { CircleDollarSign, ShieldCheck, Users, Zap } from 'lucide-react'
import type { TrustItemData } from '../types'

export const TRUST_ITEMS: TrustItemData[] = [
  { id: 'speed', icon: Zap, title: 'Settles in seconds', description: 'Solana speed, not bank days' },
  { id: 'fees', icon: CircleDollarSign, title: 'Fees under a cent', description: 'More of every sale stays yours' },
  { id: 'escrow', icon: ShieldCheck, title: 'Escrow on every gig', description: 'Funds release when you confirm' },
  { id: 'split', icon: Users, title: 'Split without chasing', description: 'Everyone approves their own share' },
]