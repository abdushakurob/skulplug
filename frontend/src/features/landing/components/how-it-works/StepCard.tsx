import { cn } from '@/lib/cn'
import { IconTile } from '@/components/ui'
import type { HowItWorksStepData } from '../../types'

interface StepCardProps extends Omit<HowItWorksStepData, 'id'> {
  number: string
}

export function StepCard({ number, icon, title, description, highlight = false }: StepCardProps) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl border bg-white/[0.85] px-6 pb-5 pt-5">
      <div className="flex items-center justify-between">
        <IconTile
          icon={icon}
          size={22}
          className={cn('size-12 rounded-[14px]', highlight ? 'bg-plug-600 text-white' : 'bg-plug-50 text-plug-600')}
        />
        <span className="font-display text-[28px] font-bold tracking-[-1px] text-border">{number}</span>
      </div>
      <h3 className="font-display text-xl font-semibold tracking-[-0.5px] text-ink">{title}</h3>
      <p className="text-[15px] leading-[1.6] text-muted">{description}</p>
    </article>
  )
}