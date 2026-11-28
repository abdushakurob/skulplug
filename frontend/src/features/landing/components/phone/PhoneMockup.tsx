import { Bell } from 'lucide-react'
import { cn } from '@/lib/cn'
import { PHONE } from '../../data/phone.ts'
import { ActivityList } from './ActivityList.tsx'
import { BalanceCard } from './BalanceCard.tsx'
import { ExploreCampus } from './ExploreCampus.tsx'
import { QuickActions } from './QuickActions.tsx'

interface PhoneMockupProps {
  className?: string
}

export function PhoneMockup({ className }: PhoneMockupProps) {
  const { statusBar, greeting, userName } = PHONE

  return (
    <div className={cn('w-[340px] max-w-full rounded-[46px] bg-phone-bezel p-2 shadow-phone', className)}>
      <div className="flex flex-col gap-3 rounded-[36px] bg-surface px-4 pb-4 pt-3">
        <div className="flex justify-between">
          <span className="text-[13px] font-semibold text-ink">{statusBar.time}</span>
          <span className="text-[11px] font-medium text-muted">{statusBar.network}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-muted">{greeting}</p>
            <p className="font-display text-lg font-bold tracking-[-0.4px] text-ink">{userName}</p>
          </div>
          <span className="flex size-10 items-center justify-center rounded-full border bg-white text-body">
            <Bell size={18} aria-hidden="true" />
          </span>
        </div>

        <BalanceCard />
        <QuickActions />
        <ExploreCampus />
        <ActivityList />
      </div>
    </div>
  )
}