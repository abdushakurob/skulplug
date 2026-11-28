import type { User } from '@supabase/supabase-js'

export interface UserIdentity {
  fullName: string
  firstName: string
  initials: string
  handle: string
  university: string
  level: string
  businessMode: boolean
  onboardingCompleted: boolean
}

function titleCaseFromEmail(email?: string): string {
  if (!email) return ''
  return email
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export function deriveHandle(nameOrEmail: string): string {
  return (
    nameOrEmail
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 16) || 'student'
  )
}

export function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'SP'
  )
}

export function getUserIdentity(user: User | null): UserIdentity {
  const meta = (user?.user_metadata ?? {}) as Record<string, unknown>
  const fallbackName = titleCaseFromEmail(user?.email)
  const fullName = String(meta.full_name || meta.name || fallbackName || 'Campus Explorer')
  const firstName = fullName.split(/\s+/)[0] || 'there'
  const rawHandle = String(meta.handle || deriveHandle(fullName))

  return {
    fullName,
    firstName,
    initials: getInitials(fullName),
    handle: rawHandle.replace(/^@/, ''),
    university: String(meta.university || 'FUT Minna'),
    level: String(meta.level || '200 Level'),
    businessMode: Boolean(meta.business_mode || meta.account_type === 'business'),
    onboardingCompleted: Boolean(meta.onboarding_completed),
  }
}
