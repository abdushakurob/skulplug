import { Section, SectionHeader } from '@/components/ui'
import { AudienceCard } from '../components/audiences/AudienceCard'
import { AUDIENCES, AUDIENCES_HEADER } from '../data/audiences'

export function AudiencesSection() {
  const { id, ...header } = AUDIENCES_HEADER

  return (
    <Section id={id} className="bg-white" containerClassName="py-12 sm:py-16 xl:py-20">
      <SectionHeader
        {...header}
        className="mx-auto"
        titleClassName="max-w-[720px]"
        descriptionClassName="max-w-[620px]"
      />

      <div className="mt-8 grid grid-cols-1 items-stretch gap-4 sm:gap-6 lg:grid-cols-2 xl:mt-10">
        {AUDIENCES.map((audience) => (
          <AudienceCard key={audience.id} audience={audience} />
        ))}
      </div>
    </Section>
  )
}