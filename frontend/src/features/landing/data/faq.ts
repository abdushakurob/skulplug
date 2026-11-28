import { SECTION_IDS } from '@/config/navigation'
import type { FaqContent } from '../types'

export const FAQ: FaqContent = {
  id: SECTION_IDS.faq,
  badge: 'FAQ',
  title: 'Questions, answered',
  description: 'Still curious? Reach the team any time from the Help tab in the app.',
  items: [
    {
      id: 'need-crypto',
      question: 'Do I need crypto to get started?',
      answer:
        'No. Create an account and browse right away. You only fund your wallet when you are ready to buy, pay, or reserve funds for offline use.',
    },
    {
      id: 'which-wallet',
      question: 'Which wallet does SkulPlug use?',
      answer:
        'SkulPlug creates an embedded Solana wallet for you at sign-up, and you can also connect an external Solana wallet whenever you prefer.',
    },
    {
      id: 'escrow-protection',
      question: 'How does escrow protect me?',
      answer:
        'For service gigs and campus orders, your payment is held in escrow and only released to the seller once you confirm the work or item is delivered.',
    },
    {
      id: 'pending-settlement',
      question: 'What does "pending settlement" mean?',
      answer:
        'When you authorize a payment offline, the merchant verifies it locally on the spot. It stays marked as pending settlement until either phone reconnects and Solana confirms it.',
    },
    {
      id: 'cost-to-use',
      question: 'What does it cost to use SkulPlug?',
      answer:
        'Creating an account and browsing campus listings is free. Standard Solana network fees are tiny fractions of a cent, and any service fees are shown clearly before you confirm.',
    },
  ],
}
