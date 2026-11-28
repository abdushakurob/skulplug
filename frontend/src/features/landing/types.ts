import type { LucideIcon } from 'lucide-react'

export interface Cta {
  label: string
  href: string
}

/* Shared tones */
export type IconTone = 'success' | 'brand' | 'pending'
export type PillarTone = 'market' | 'services' | 'payments' | 'groups'

/* Hero + phone */
export interface HeroContent {
  badge: string
  title: { before: string; highlight: string; after: string }
  description: string
  primaryCta: Cta
  secondaryCta: Cta
  proof: string[]
}

export interface QuickAction {
  id: string
  label: string
  icon: LucideIcon
}

export interface ActivityAmount {
  value: string
  positive: boolean
}

export interface ActivityItem {
  id: string
  icon: LucideIcon
  tone: IconTone
  title: string
  meta: string
  amount?: ActivityAmount
  status?: string
}

export interface PhoneContent {
  statusBar: { time: string; network: string }
  greeting: string
  userName: string
  balance: { label: string; amount: string; currency: string; reserved: string }
  quickActions: QuickAction[]
  explore: { title: string; seeAll: string; chips: string[]; activeChip: number }
  activityTitle: string
  activity: ActivityItem[]
}

export interface ToastItem {
  id: string
  icon: LucideIcon
  tone: IconTone
  title: string
  description: string
  placement: string
}

/* Trust strip */
export interface TrustItemData {
  id: string
  icon: LucideIcon
  title: string
  description: string
}

/* Pillars */
export interface PillarsHeader {
  badge: string
  title: string
  description: string
}

export interface Pillar {
  id: string
  tone: PillarTone
  icon: LucideIcon
  previews: string[]
  label: string
  title: string
  description: string
  cta: Cta
}

/* How it works */
export interface HowItWorksStepData {
  id: string
  icon: LucideIcon
  title: string
  description: string
  highlight?: boolean
}

export interface HowItWorksContent {
  badge: string
  title: string
  description: string
  steps: HowItWorksStepData[]
}

/* Offline payments */
export interface OfflineStepData {
  id: string
  icon: LucideIcon
  title: string
  description: string
}

export interface PaymentDetail {
  label: string
  value: string
  icon?: LucideIcon
  tone?: 'pending'
}

export type TimelineStatus = 'done' | 'pending' | 'upcoming'

export interface TimelineStep {
  id: string
  status: TimelineStatus
  title: string
  description: string
  badge?: string
}

export interface PaymentCardData {
  merchant: { icon: LucideIcon; name: string; detail: string; amount: string }
  details: PaymentDetail[]
  timeline: TimelineStep[]
  note: string
}

export interface OfflineContent {
  id: string
  badge: string
  title: string
  description: string
  steps: OfflineStepData[]
  cta: Cta
  card: PaymentCardData
}

/* Audiences */
export interface AudiencesHeader {
  id: string
  badge: string
  title: string
  description: string
}

export interface AudienceStat {
  label: string
  value: string
}

export interface AudienceData {
  id: string
  tone: 'light' | 'dark'
  badge: string
  title: string
  bullets: string[]
  stats?: AudienceStat[]
  cta: Cta
}

/* Categories */
export type CategoryTone = 'product' | 'service'

export interface CategoryItem {
  id: string
  tone: CategoryTone
  icon: LucideIcon
  title: string
  description: string
}

export interface CategoriesContent {
  badge: string
  title: string
  cta: Cta
  items: CategoryItem[]
}

/* FAQ */
export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface FaqContent {
  id: string
  badge: string
  title: string
  description: string
  items: FaqItem[]
}

/* Final CTA */
export interface FinalCtaContent {
  title: string
  description: string
  primaryCta: Cta
  secondaryCta: Cta
}