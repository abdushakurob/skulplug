import { cn } from '@/lib/cn'
import { IconTile } from '@/components/ui'
import { PHONE } from '../../data/phone'
import { ICON_TONES } from '../../lib/iconTones'
import type { ActivityItem } from '../../types'

type ActivityAmountProps = Pick<ActivityItem, 'amount' | 'status'>

function ActivityAmount({ amount, status }: ActivityAmountProps) {
  if (status) {
    return (
      <span className="rounded-full bg-pending-bg px-2 py-[3px] text-[11px] font-semibold text-pending">
        {status}
      </span>
    )
  }

  if (!amount) return null

  return (
    <span className={cn('text-[13px] font-semibold', amount.positive ? 'text-success' : 'text-ink')}>
      {amount.value}
    </span>
  )
}

export function ActivityList() {
  const { activityTitle, activity } = PHONE

  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-display text-[15px] font-semibold text-ink">{activityTitle}</h3>

      <ul className="rounded-2xl border bg-white px-3.5 py-0.5">
        {activity.map(({ id, icon, tone, title, meta, amount, status }) => (
          <li key={id} className="flex min-w-0 items-center justify-between gap-2 border-b py-2 last:border-b-0">
            <div className="flex items-center gap-2.5">
              <IconTile icon={icon} size={17} className={cn('size-8 rounded-full', ICON_TONES[tone])} />
              <div className="flex min-w-0 flex-col gap-px">
                <p className="text-[13px] font-semibold text-ink">{title}</p>
                <p className="text-[11px] text-muted">{meta}</p>
              </div>
            </div>
            <ActivityAmount amount={amount} status={status} />
          </li>
        ))}
      </ul>
    </div>
  )
}