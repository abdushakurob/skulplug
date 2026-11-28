import { AnimatePresence, motion } from 'motion/react'
import { Footer } from '@/components/layout/Footer'
import { LoadingScreen } from '@/components/layout/LoadingScreen'
import { Navbar } from '@/components/layout/Navbar'
import { useAuth } from '@/lib/AuthContext'
import { motionEase } from '@/lib/motion'
import { getUserIdentity } from '@/lib/userProfile'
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
  const { user, loading } = useAuth()
  const greeting = user
    ? `Welcome back, ${getUserIdentity(user).firstName}…`
    : 'Loading your campus experience…'

  return (
    <AnimatePresence mode="wait">
      {loading ? (
        <LandingLoadingScreen key="loading" message={greeting} />
      ) : (
        <motion.div
          key="landing"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.24, ease: motionEase }}
          className="min-h-screen gradient-hero"
        >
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
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function LandingLoadingScreen({ message }: { message: string }) {
  return (
    <motion.main
      key="loading"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[100]"
    >
      <LoadingScreen message={message} />
    </motion.main>
  )
}
