import { Button, Section, SectionHeader } from '@/components/ui'
import { OfflineStepList } from '../components/offline/OfflineStepList.tsx'
import { PaymentStatusCard } from '../components/offline/PaymentStatusCard'
import { OFFLINE } from '../data/offline'

export function OfflinePaymentsSection() {
  const { id, badge, title, description, steps, cta, card } = OFFLINE

  return (
    <Section
      id={id}
      className="gradient-offline bg-navy-900"
      containerClassName="flex flex-col items-center gap-10 py-12 sm:py-16 xl:flex-row xl:items-center xl:justify-between xl:gap-12 xl:py-20"
    >
      <div className="flex w-full max-w-[560px] flex-col items-start gap-5">
        <SectionHeader
          align="left"
          tone="dark"
          badge={badge}
          title={title}
          description={description}
          className="gap-6"
          descriptionClassName="max-w-[540px]"
        />
        <OfflineStepList steps={steps} />
        <div className="pt-1 sm:pt-2">
          <Button variant="outlineInverse" href={cta.href}>
            {cta.label}
          </Button>
        </div>
      </div>

      <PaymentStatusCard card={card} />
    </Section>
  )
}