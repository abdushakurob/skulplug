import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

interface IconTileProps {
  icon: LucideIcon
  size?: number
  strokeWidth?: number
  className?: string
}

/** Icon inside a sized/colored container. Sizing and color come in through className. */
export function IconTile({ icon: Icon, size = 20, strokeWidth = 2, className }: IconTileProps) {
  return (
    <span className={cn('inline-flex shrink-0 items-center justify-center', className)}>
      <Icon size={size} strokeWidth={strokeWidth} aria-hidden="true" />
    </span>
  )
}