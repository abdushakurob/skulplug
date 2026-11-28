import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { TimelineStatus, TimelineStep } from '../../types'

interface StatusStyles {
  marker: string
  dot?: string
  title: string
}

const STATUS_STYLES: Record<TimelineStatus, StatusStyles> = {
  done: { marker: 'border-success-solid bg-success-solid/[0.18]', title: 'text-white' },
  pending: {
    marker: 'border-pending-on-dark bg-pending-on-dark/[0.16]',
    dot: 'bg-pending-on-dark',
    title: 'text-white',
  },
  upcoming: { marker: 'border-white/25', dot: 'bg-white/30', title: 'text-white/[0.55]' },
}

function TimelineMarker({ status }: { status: TimelineStatus }) {
  const { marker, dot } = STATUS_STYLES[status]

  return (
    <span className={cn('flex size-[22px] items-center justify-center rounded-full border-[1.5px]', marker)}>
      {status === 'done' ? (
        <Check size={12} strokeWidth={3} className="text-success-on-dark" aria-hidden="true" />
      ) : (
        <span className={cn('size-2 rounded-full', dot)} />
      )}
    </span>
  )
}

interface StatusTimelineProps {
  steps: TimelineStep[]
}

export function StatusTimeline({ steps }: StatusTimelineProps) {
  return (
    <ol className="flex flex-col">
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1

        return (
          <li key={step.id} className="flex gap-3">
            <div className="flex flex-col items-center gap-1">
              <TimelineMarker status={step.status} />
              {!isLast && <span className="h-6 w-0.5 bg-white/15" />}
            </div>

            <div className={cn('flex flex-col gap-[3px]', !isLast && 'pb-2')}>
              <div className="flex items-center gap-2">
                <p className={cn('text-[15px] font-semibold', STATUS_STYLES[step.status].title)}>{step.title}</p>
                {step.badge && (
                  <span className="rounded-full bg-pending-on-dark/[0.16] px-2.5 py-1 text-xs font-semibold text-pending-on-dark">
                    {step.badge}
                  </span>
                )}
              </div>
              <p className="text-[13px] text-white/[0.55]">{step.description}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}