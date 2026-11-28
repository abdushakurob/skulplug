import { SECTION_IDS } from '@/config/navigation'
import { Section } from '@/components/ui'
import { HeroCopy } from '../components/hero/HeroCopy'
import { HeroVisual } from '../components/hero/HeroVisual.tsx'

export function HeroSection() {
  return (
    <Section
      id={SECTION_IDS.hero}
      className="gradient-hero"
      containerClassName="flex flex-col items-center gap-8 pb-12 pt-8 xl:flex-row xl:justify-between xl:gap-10 xl:pb-16 xl:pt-12"
    >
      <HeroCopy />
      <HeroVisual />
    </Section>
  )
}