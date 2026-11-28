import { TOASTS } from '../../data/phone.ts'
import { PhoneMockup } from '../phone/PhoneMockup.tsx'
import { FloatingToast } from './FloatingToast.tsx'

export function HeroVisual() {
  return (
    <div className="relative h-[620px] w-[520px] shrink-0">
      <PhoneMockup className="absolute left-[100px] top-0" />
      {TOASTS.map(({ id, placement, ...toast }) => (
        <FloatingToast key={id} className={placement} {...toast} />
      ))}
    </div>
  )
}