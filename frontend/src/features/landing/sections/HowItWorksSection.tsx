import { SECTION_IDS } from '@/config/navigation'
import { Section, SectionHeader } from '@/components/ui'
import { StepCard } from '../components/how-it-works/StepCard'
import { HOW_IT_WORKS } from '../data/howItWorks'

export function HowItWorksSection() {
  const { badge, title, description, steps } = HOW_IT_WORKS

  return (
    <Section id={SECTION_IDS.howItWorks} className="gradient-how-it-works" containerClassName="py-12 sm:py-16 xl:py-18">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <SectionHeader align="left" badge={badge} title={title} titleClassName="max-w-[720px]" />
        <p className="w-full max-w-[420px] text-base leading-[1.6] text-muted sm:text-[17px] md:shrink-0">
          {description}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:mt-10 xl:grid-cols-4">
        {steps.map(({ id, ...step }, index) => (
          <StepCard key={id} number={String(index + 1).padStart(2, '0')} {...step} />
        ))}
      </div>
    </Section>
  )
}