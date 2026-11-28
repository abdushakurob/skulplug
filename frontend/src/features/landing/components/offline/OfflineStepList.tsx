import { IconTile } from '@/components/ui'
import type { OfflineStepData } from '../../types'

interface OfflineStepListProps {
  steps: OfflineStepData[]
}

export function OfflineStepList({ steps }: OfflineStepListProps) {
  return (
    <ul className="flex flex-col gap-4 pt-1">
      {steps.map(({ id, icon, title, description }) => (
        <li key={id} className="flex items-start gap-4">
          <IconTile
            icon={icon}
            size={20}
            className="size-10 rounded-xl border border-white/[0.12] bg-white/[0.08] text-plug-on-dark"
          />
          <div className="flex flex-col gap-1">
            <p className="font-display text-[17px] font-semibold text-white">{title}</p>
            <p className="max-w-[440px] text-[15px] leading-[1.5] text-white/[0.65]">{description}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}