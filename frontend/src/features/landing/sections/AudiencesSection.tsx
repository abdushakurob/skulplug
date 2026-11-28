import { Section, SectionHeader } from '@/components/ui'
import { AudienceCard } from '../components/audiences/AudienceCard'
import { AUDIENCES, AUDIENCES_HEADER } from '../data/audiences'

export function AudiencesSection() {
  const { id, ...header } = AUDIENCES_HEADER

  return (
    <Section id={id} className="bg-white" containerClassName="pb-20 pt-20">
      <SectionHeader
        {...header}
        className="mx-auto"
        titleClassName="max-w-[720px]"
        descriptionClassName="max-w-[620px]"
      />

      <div className="mt-10 grid grid-cols-2 items-stretch gap-6">
        {AUDIENCES.map((audience) => (
          <AudienceCard key={audience.id} audience={audience} />
        ))}
      </div>
    </Section>
  )
}