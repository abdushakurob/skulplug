import type { PillarTone } from '../types'

interface PillarToneClasses {
  visual: string
  icon: string
  chip: string
  label: string
}

/** One entry per pillar accent. Class strings are written out in full so Tailwind can see them. */
export const PILLAR_TONES: Record<PillarTone, PillarToneClasses> = {
  market: {
    visual: '[--pillar-tint:var(--color-accent-market-bg)] [--pillar-accent:var(--color-accent-market)]',
    icon: 'text-accent-market',
    chip: 'border-accent-market/15',
    label: 'bg-accent-market/10 text-accent-market',
  },
  services: {
    visual: '[--pillar-tint:var(--color-accent-services-bg)] [--pillar-accent:var(--color-accent-services)]',
    icon: 'text-accent-services',
    chip: 'border-accent-services/15',
    label: 'bg-accent-services/10 text-accent-services',
  },
  payments: {
    visual: '[--pillar-tint:var(--color-accent-payments-bg)] [--pillar-accent:var(--color-accent-payments)]',
    icon: 'text-accent-payments',
    chip: 'border-accent-payments/15',
    label: 'bg-accent-payments/10 text-accent-payments',
  },
  groups: {
    visual: '[--pillar-tint:var(--color-accent-groups-bg)] [--pillar-accent:var(--color-accent-groups)]',
    icon: 'text-accent-groups',
    chip: 'border-accent-groups/15',
    label: 'bg-accent-groups/10 text-accent-groups',
  },
}