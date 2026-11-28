import { Info } from 'lucide-react'
import { cn } from '@/lib/cn'
import { IconTile } from '@/components/ui'
import type { PaymentCardData, PaymentDetail } from '../../types'
import { StatusTimeline } from './StatusTimeline'

function DetailRow({ label, value, icon: Icon, tone }: PaymentDetail) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-white/[0.55]">{label}</dt>
      <dd
        className={cn(
          'flex items-center gap-1.5 font-medium',
          tone === 'pending' ? 'text-pending-on-dark' : 'text-white',
        )}
      >
        {Icon && <Icon size={14} aria-hidden="true" />}
        {value}
      </dd>
    </div>
  )
}

interface PaymentStatusCardProps {
  card: PaymentCardData
  className?: string
}

export function PaymentStatusCard({ card, className }: PaymentStatusCardProps) {
  const { merchant, details, timeline, note } = card

  return (
    <div
      className={cn(
        'flex w-full max-w-[500px] shrink-0 flex-col gap-4 rounded-[22px] border border-white/10 bg-navy-800 p-4 shadow-panel sm:p-6',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <IconTile icon={merchant.icon} size={20} className="size-11 rounded-xl bg-plug-600 text-white shadow-tile" />
          <div className="flex flex-col gap-0.5 whitespace-nowrap">
            <p className="font-display text-[17px] font-semibold text-white">{merchant.name}</p>
            <p className="text-[13px] text-white/60">{merchant.detail}</p>
          </div>
        </div>
        <p className="font-display text-xl font-bold tracking-[-0.5px] text-white">{merchant.amount}</p>
      </div>

      <dl className="flex flex-col gap-2 rounded-[14px] bg-white/5 p-3 text-[13px]">
        {details.map((detail) => (
          <DetailRow key={detail.label} {...detail} />
        ))}
      </dl>

      <StatusTimeline steps={timeline} />

      <div className="flex items-start gap-2.5 rounded-xl border border-plug-500/25 bg-plug-500/10 p-3">
        <Info size={18} className="shrink-0 text-plug-on-dark" aria-hidden="true" />
        <p className="text-[13px] leading-[1.5] text-white/[0.85]">{note}</p>
      </div>
    </div>
  )
}