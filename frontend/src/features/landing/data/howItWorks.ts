import { Camera, Handshake, Lock, MessageCircle } from 'lucide-react'
import type { HowItWorksContent } from '../types'

export const HOW_IT_WORKS: HowItWorksContent = {
  badge: 'How a deal works',
  title: 'From listing to pickup, protected end to end',
  description:
    'Every purchase and gig can run through escrow. The money is held by the SkulPlug program on Solana, not by us, until both sides are happy.',
  steps: [
    {
      id: 'list',
      icon: Camera,
      title: 'List it',
      description: 'Snap a photo, set a price in USDC or SOL, and publish in under a minute.',
    },
    {
      id: 'agree',
      icon: MessageCircle,
      title: 'Agree on terms',
      description: 'Chat with the buyer, settle the price, and pick a campus meetup spot.',
    },
    {
      id: 'escrow',
      icon: Lock,
      title: 'Pay into escrow',
      description: 'The buyer funds the order. Funds are locked on-chain, visible to both sides.',
      highlight: true,
    },
    {
      id: 'release',
      icon: Handshake,
      title: 'Meet and release',
      description: 'Confirm the handoff and the payment lands in the seller wallet instantly.',
    },
  ],
}