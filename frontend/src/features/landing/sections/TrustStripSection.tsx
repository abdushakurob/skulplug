import { Section } from '@/components/ui'
import { TrustItem } from '../components/trust/TrustItem'
import { TRUST_ITEMS } from '../data/trust'

export function TrustStripSection() {
  return (
    <Section className="border-y bg-white" containerClassName="flex items-start justify-between py-6">
      {TRUST_ITEMS.map(({ id, ...item }) => (
        <TrustItem key={id} {...item} />
      ))}
    </Section>
  )
}