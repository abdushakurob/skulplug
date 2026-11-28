import { Section, SectionHeader } from '@/components/ui'
import { StepCard } from '../components/how-it-works/StepCard'
import { HOW_IT_WORKS } from '../data/howItWorks'

export function HowItWorksSection() {
  const { badge, title, description, steps } = HOW_IT_WORKS

  return (
    <Section className="gradient-how-it-works" containerClassName="py-18">
      <div className="flex items-end justify-between">
        <SectionHeader align="left" badge={badge} title={title} titleClassName="max-w-[720px]" />
        <p className="w-[420px] text-[17px] leading-[1.6] text-muted">{description}</p>
      </div>

      <div className="mt-10 grid grid-cols-4 gap-5">
        {steps.map(({ id, ...step }, index) => (
          <StepCard key={id} number={String(index + 1).padStart(2, '0')} {...step} />
        ))}
      </div>
    </Section>
  )
}