import { Button, Section } from '@/components/ui'
import { FINAL_CTA } from '../data/finalCta'

export function FinalCtaSection() {
  const { title, description, primaryCta, secondaryCta } = FINAL_CTA

  return (
    <Section className="bg-white" containerClassName="pb-20 pt-4">
      <div className="gradient-cta flex flex-col items-center gap-4 rounded-[28px] px-16 py-14 text-center">
        <h2 className="max-w-[720px] font-display text-[52px] font-medium leading-[1.1] tracking-[-2px] text-white">
          {title}
        </h2>
        <p className="max-w-[560px] text-lg leading-[1.6] text-white/90">{description}</p>
        <div className="flex items-center gap-3 pt-2">
          <Button variant="secondary" href={primaryCta.href}>
            {primaryCta.label}
          </Button>
          <Button variant="outlineInverse" href={secondaryCta.href}>
            {secondaryCta.label}
          </Button>
        </div>
      </div>
    </Section>
  )
}
