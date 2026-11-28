import { SECTION_IDS } from '@/config/navigation'
import { Section, SectionHeader } from '@/components/ui'
import { PillarCard } from '../components/pillars/PillarCard'
import { PILLARS, PILLARS_HEADER } from '../data/pillars'

export function PillarsSection() {
  return (
    <Section id={SECTION_IDS.pillars} className="bg-white" containerClassName="py-18">
      <SectionHeader
        {...PILLARS_HEADER}
        className="mx-auto"
        titleClassName="max-w-[720px]"
        descriptionClassName="max-w-[620px]"
      />

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:mt-10 xl:grid-cols-4 xl:gap-6">
        {PILLARS.map((pillar) => (
          <PillarCard key={pillar.id} pillar={pillar} />
        ))}
      </div>
    </Section>
  )
}