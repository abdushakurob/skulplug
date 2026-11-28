import { cn } from '@/lib/cn'
import { IconTile } from '@/components/ui'
import { ICON_TONES } from '../../lib/iconTones'
import type { ToastItem } from '../../types'

type FloatingToastProps = Omit<ToastItem, 'id' | 'placement'> & { className?: string }

export function FloatingToast({ icon, tone, title, description, className }: FloatingToastProps) {
  return (
    <div
      className={cn(
        'absolute flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl border bg-white py-3.5 pl-3.5 pr-[18px] shadow-float',
        className,
      )}
    >
      <IconTile icon={icon} size={18} className={cn('size-10 rounded-full', ICON_TONES[tone])} />
      <div className="flex min-w-0 flex-col gap-0.5 sm:whitespace-nowrap">
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="text-xs text-muted">{description}</p>
      </div>
    </div>
  )
}