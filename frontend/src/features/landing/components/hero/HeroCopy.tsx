import { Check } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { HERO } from '../../data/hero'

export function HeroCopy() {
  const { badge, title, description, primaryCta, secondaryCta, proof } = HERO

  return (
    <div className="flex w-[620px] flex-col items-start gap-5">
      <Badge>{badge}</Badge>

      <h1 className="font-display text-[62px] font-semibold leading-[1.06] tracking-[-2.5px] text-ink">
        {title.before}
        <span className="text-plug-600">{title.highlight}</span>
        {title.after}
      </h1>

      <p className="max-w-[560px] text-[19px] leading-[1.6] tracking-[-0.2px] text-muted">{description}</p>

      <div className="flex gap-3">
        <Button href={primaryCta.href}>{primaryCta.label}</Button>
        <Button variant="secondary" href={secondaryCta.href}>
          {secondaryCta.label}
        </Button>
      </div>

      <ul className="flex gap-[22px] pt-1.5">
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