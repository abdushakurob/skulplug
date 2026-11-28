import { Check } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { HERO } from '../../data/hero'

export function HeroCopy() {
  const { badge, title, description, primaryCta, secondaryCta, proof } = HERO

  return (
    <div className="flex w-full max-w-[620px] flex-col items-start gap-4 sm:gap-5">
      <Badge>{badge}</Badge>

      <h1 className="font-display text-[38px] font-semibold leading-[1.08] tracking-[-1.5px] text-ink sm:text-5xl sm:tracking-[-2px] xl:text-[62px] xl:tracking-[-2.5px]">
        {title.before}
        <span className="text-plug-600">{title.highlight}</span>
        {title.after}
      </h1>

      <p className="max-w-[560px] text-base leading-[1.6] text-muted sm:text-lg xl:text-[19px]">
        {description}
      </p>

      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Button className="w-full sm:w-auto" href={primaryCta.href}>
          {primaryCta.label}
        </Button>
        <Button className="w-full sm:w-auto" variant="secondary" href={secondaryCta.href}>
          {secondaryCta.label}
        </Button>
      </div>

      <ul className="flex flex-col gap-2 pt-1.5 sm:flex-row sm:gap-[22px]">
        {proof.map((text) => (
          <li key={text} className="flex items-center gap-[7px] text-sm font-medium text-body">
            <Check size={16} className="text-plug-600" aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>
    </div>
  )
}