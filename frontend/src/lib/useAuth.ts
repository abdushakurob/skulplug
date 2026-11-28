import { createClient } from '@supabase/supabase-js'
import { deriveHandle } from './userProfile'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY

// Supabase client singleton
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

/** Sign up with email, password, and optional full name */
export async function signUpWithEmail(email: string, password: string, fullName?: string) {
  const cleanName = fullName?.trim()
  return supabase.auth.signUp({
    email,
    password,
    options: cleanName
      ? {
          data: {
            full_name: cleanName,
            name: cleanName,
            handle: deriveHandle(cleanName),
          },
        }
      : undefined,
  })
}

/** Sign in with email and password */
export async function signInWithEmail(email: string, password: string) {
  return supabase.auth.signInWithPassword({ email, password })
}

/** Sign in with Google provider via Supabase */
export async function signInWithGoogle() {
  return supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/onboarding` },
  })
}

/** Persist personalized onboarding profile to Supabase user metadata */
export async function saveUserProfileMetadata(data: {
  fullName: string
  handle: string
  university: string
  level: string
  accountType: 'student' | 'business'
  walletOption: 'create' | 'connect'
}) {
  return supabase.auth.updateUser({
    data: {
      full_name: data.fullName.trim(),
      name: data.fullName.trim(),
      handle: data.handle.trim().replace(/^@/, ''),
      university: data.university.trim(),
      level: data.level,
      account_type: data.accountType,
      business_mode: data.accountType === 'business',
      wallet_option: data.walletOption,
      onboarding_completed: true,
    },
  })
}

/** Send password reset email */
export async function resetPassword(email: string) {
  return supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-confirm`,
  })
}
