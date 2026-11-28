import { IconTile } from '@/components/ui'
import { PHONE } from '../../data/phone'

export function QuickActions() {
  return (
    <div className="flex justify-between px-1.5">
      {PHONE.quickActions.map(({ id, label, icon }) => (
        <div key={id} className="flex flex-col items-center gap-1">
          <IconTile icon={icon} size={22} className="size-12 rounded-full bg-plug-600 text-white shadow-tile" />
          <span className="text-xs font-medium text-body">{label}</span>
        </div>
      ))}
    </div>
  )
}