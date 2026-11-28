import { Section } from '@/components/ui'
import { HeroCopy } from '../components/hero/HeroCopy'
import { HeroVisual } from '../components/hero/HeroVisual.tsx'

export function HeroSection() {
  return (
    <Section className="gradient-hero" containerClassName="flex items-center justify-between pb-16 pt-12">
      <HeroCopy />
      <HeroVisual />
    </Section>
  )
}