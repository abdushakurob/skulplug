import { SECTION_IDS } from '@/config/navigation'
import { Button, Section } from '@/components/ui'
import { FINAL_CTA } from '../data/finalCta'

export function FinalCtaSection() {
  const { title, description, primaryCta, secondaryCta } = FINAL_CTA

  return (
    <Section id={SECTION_IDS.finalCta} className="bg-white" containerClassName="pb-12 pt-4 sm:pb-16 xl:pb-20">
      <div className="gradient-cta flex flex-col items-center gap-4 rounded-[22px] px-5 py-9 text-center sm:rounded-[28px] sm:px-8 sm:py-12 xl:px-16 xl:py-14">
        <h2 className="max-w-[720px] font-display text-[32px] font-medium leading-[1.1] tracking-[-1px] text-white sm:text-[40px] sm:tracking-[-1.5px] lg:text-[52px] lg:tracking-[-2px]">
          {title}
        </h2>
        <p className="max-w-[560px] text-base leading-[1.6] text-white/90 sm:text-lg">{description}</p>
        <div className="flex w-full flex-col items-stretch gap-3 pt-2 sm:w-auto sm:flex-row sm:items-center">
          <Button className="w-full sm:w-auto" variant="secondary" href={primaryCta.href}>
            {primaryCta.label}
          </Button>
          <Button className="w-full sm:w-auto" variant="outlineInverse" href={secondaryCta.href}>
            {secondaryCta.label}
          </Button>
        </div>
      </div>
    </Section>
  )
}
