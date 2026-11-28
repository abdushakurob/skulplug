import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type BadgeTone = 'brand' | 'onDark'

interface BadgeProps {
  tone?: BadgeTone
  className?: string
  children: ReactNode
}

const BASE =
  'inline-flex items-center whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-[1.4px]'

const TONES: Record<BadgeTone, string> = {
  brand: 'bg-plug-100 text-plug-700',
  onDark: 'bg-plug-500/[0.16] text-plug-on-dark',
}

export function Badge({ tone = 'brand', className, children }: BadgeProps) {
  return <span className={cn(BASE, TONES[tone], className)}>{children}</span>
}