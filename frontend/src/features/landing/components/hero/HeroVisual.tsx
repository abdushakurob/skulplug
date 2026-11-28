import { TOASTS } from '../../data/phone.ts'
import { PhoneMockup } from '../phone/PhoneMockup.tsx'
import { FloatingToast } from './FloatingToast.tsx'

export function HeroVisual() {
  return (
    <div className="relative h-[700px] w-full max-w-[520px] shrink-0 sm:h-[720px] xl:h-[620px]">
      <PhoneMockup className="absolute left-1/2 top-0 -translate-x-1/2 xl:left-[100px] xl:translate-x-0" />
      {TOASTS.map(({ id, placement, ...toast }) => (
        <FloatingToast key={id} className={placement} {...toast} />
      ))}
    </div>
  )
}