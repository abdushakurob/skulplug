import { IconTile } from '@/components/ui'
import type { TrustItemData } from '../../types'

type TrustItemProps = Omit<TrustItemData, 'id'>

export function TrustItem({ icon, title, description }: TrustItemProps) {
  return (
    <div className="flex items-center gap-3.5">
      <IconTile icon={icon} size={20} className="size-11 rounded-full bg-plug-50 text-plug-600" />
      <div className="flex flex-col gap-0.5 whitespace-nowrap">
        <p className="font-display text-base font-semibold tracking-[-0.3px] text-ink">{title}</p>
        <p className="text-sm text-muted">{description}</p>
      </div>
    </div>
  )
}