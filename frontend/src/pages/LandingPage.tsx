import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import {
  AudiencesSection,
  CategoriesSection,
  FaqSection,
  FinalCtaSection,
  HeroSection,
  HowItWorksSection,
  OfflinePaymentsSection,
  PillarsSection,
  TrustStripSection,
} from '@/features/landing/sections'

export default function LandingPage() {
  return (
    <div className="min-h-screen gradient-hero">
      <Navbar />
      <main className="pt-[88px]">
        <HeroSection />
        <TrustStripSection />
        <PillarsSection />
        <HowItWorksSection />
        <OfflinePaymentsSection />
        <AudiencesSection />
        <CategoriesSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  )
}
