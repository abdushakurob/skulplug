import { cn } from '@/lib/cn'
import { PHONE } from '../../data/phone'

const CHIP_BASE = 'rounded-full px-3.5 py-1.5 text-xs font-medium'
const CHIP_ACTIVE = 'bg-plug-100 text-plug-700'
const CHIP_IDLE = 'border bg-white text-body'

export function ExploreCampus() {
  const { title, seeAll, chips, activeChip } = PHONE.explore

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-[15px] font-semibold text-ink">{title}</h3>
        <a href="#" className="text-xs font-semibold text-plug-700">
          {seeAll}
        </a>
      </div>

      <div className="flex items-start gap-2">
        {chips.map((chip, index) => (
          <span key={chip} className={cn(CHIP_BASE, index === activeChip ? CHIP_ACTIVE : CHIP_IDLE)}>
            {chip}
          </span>
        ))}
      </div>
    </div>
  )
}