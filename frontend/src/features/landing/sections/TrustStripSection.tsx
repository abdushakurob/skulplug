import { SECTION_IDS } from '@/config/navigation'
import { Section } from '@/components/ui'
import { TrustItem } from '../components/trust/TrustItem'
import { TRUST_ITEMS } from '../data/trust'

export function TrustStripSection() {
  return (
    <Section id={SECTION_IDS.trust} className="border-y bg-white" containerClassName="grid grid-cols-1 gap-5 py-6 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4 xl:gap-4">
      {TRUST_ITEMS.map(({ id, ...item }) => (
        <TrustItem key={id} {...item} />
      ))}
    </Section>
  )
}