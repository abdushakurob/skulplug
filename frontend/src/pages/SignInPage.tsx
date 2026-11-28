import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Clock, Loader2, Users } from 'lucide-react'
import { Button } from '@/components/ui'
import { AuthLayout } from '@/features/auth/AuthLayout'
import { useAuth } from '@/lib/AuthContext'
import { signInWithEmail, signInWithGoogle } from '@/lib/useAuth'
import { getUserIdentity } from '@/lib/userProfile'

const SYNC_ITEMS = [
  {
    id: 'prints',
    title: 'Campus Prints',
    meta: 'Offline · syncing now',
    amount: '3.00 USDC',
    status: 'Syncing',
    icon: Clock,
    iconStyle: 'bg-pending-bg text-pending',
    pillStyle: 'bg-pending-bg text-pending',
  },
  {
    id: 'canteen',
    title: 'Mama Put Canteen',
    meta: 'Confirmed on Solana',
    amount: '4.50 USDC',
    status: 'Confirmed',
    icon: Check,
    iconStyle: 'bg-success-bg text-success',
    pillStyle: 'bg-success-bg text-success',
  },
  {
    id: 'light-bill',
    title: 'Room 204 light bill',
    meta: 'Your share approved',
    amount: '6.25 USDC',
    status: '3 of 4 paid',
    icon: Users,
    iconStyle: 'bg-plug-100 text-plug-600',
    pillStyle: 'bg-plug-100 text-plug-700',
  },
]

export default function SignInPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [keepSignedIn, setKeepSignedIn] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const typedHandle = email.includes('@')
    ? email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : ''
  const activeIdentity = user ? getUserIdentity(user) : null
  const greetingName = activeIdentity?.firstName || typedHandle

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const { data, error: authError } = await signInWithEmail(email, password)
    setLoading(false)
    if (authError) {
      setError(authError.message)
      return
    }
    const onboardingDone = Boolean(data.user?.user_metadata?.onboarding_completed)
    navigate(onboardingDone ? '/dashboard' : '/onboarding', { replace: true })
  }

  const handleGoogle = async () => {
    setError(null)
    setGoogleLoading(true)
    const { error: authError } = await signInWithGoogle()
    setGoogleLoading(false)
    if (authError) setError(authError.message)
    // Supabase redirects automatically on success
  }

  return (
    <AuthLayout
      title={greetingName ? `Welcome back, ${greetingName}` : 'Welcome back'}
      subtitle="Sign in to pick up your orders, payments, and pending offline transactions."
      footerNote="Protected by wallet-level signing. We never ask for your seed phrase."
      panelBadge="Welcome back"
      panelTitle="Pick up right where you left off."
      panelDescription="Anything you paid offline syncs to Solana as soon as you reconnect. You will see exactly what is confirmed and what is still pending."
      panelTrust={['Auto-sync', 'Clear statuses', 'Escrow safe']}
      panelPreview={
        <ul className="w-full max-w-[440px] divide-y rounded-[20px] bg-white px-5 py-1 shadow-panel">
          {SYNC_ITEMS.map(({ id, title, meta, amount, status, icon: Icon, iconStyle, pillStyle }) => (
            <li key={id} className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <span className={`flex size-10 items-center justify-center rounded-full ${iconStyle}`}>
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-semibold text-ink">{title}</p>
                  <p className="text-xs text-muted">{meta}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <p className="text-sm font-semibold text-ink">{amount}</p>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${pillStyle}`}>{status}</span>
              </div>
            </li>
          ))}
        </ul>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Error banner */}
        {error && (
          <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Google */}
        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading || loading}
          className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-border-strong bg-white text-[15px] font-semibold text-ink transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
        >
          {googleLoading ? (
            <Loader2 size={20} className="animate-spin text-plug-600" />
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M19.6 10.23c0-.68-.06-1.36-.18-2H10v3.79h5.4a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.74 3-4.31 3-7.31z" fill="#4285F4"/>
              <path d="M10 20c2.7 0 4.96-.9 6.62-2.44l-3.24-2.5c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.75-5.58-4.1H1.08v2.58A10 10 0 0 0 10 20z" fill="#34A853"/>
              <path d="M4.42 11.92A5.98 5.98 0 0 1 4.1 10c0-.67.12-1.32.32-1.92V5.5H1.08A10 10 0 0 0 0 10c0 1.6.38 3.12 1.08 4.5l3.34-2.58z" fill="#FBBC05"/>
              <path d="M10 3.96c1.47 0 2.78.5 3.82 1.5l2.86-2.86C14.95.9 12.7 0 10 0A10 10 0 0 0 1.08 5.5l3.34 2.58C5.2 5.71 7.4 3.96 10 3.96z" fill="#EA4335"/>
            </svg>
          )}
          {googleLoading ? 'Redirecting…' : 'Sign in with Google'}
        </button>

        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[13px] text-[#94a3b8]">or use your email</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-body">Campus email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tolu@futminna.edu.ng"
            className="h-[50px] rounded-[10px] border border-border-strong bg-white px-4 text-[15px] text-ink placeholder:text-[#94a3b8] focus:border-plug-600 focus:outline-none focus:ring-4 focus:ring-plug-100"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-body">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="h-[50px] rounded-[10px] border border-border-strong bg-white px-4 text-[15px] text-ink placeholder:text-[#94a3b8] focus:border-plug-600 focus:outline-none focus:ring-4 focus:ring-plug-100"
          />
        </label>

        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2.5 select-none">
            <input
              type="checkbox"
              checked={keepSignedIn}
              onChange={(e) => setKeepSignedIn(e.target.checked)}
              className="sr-only"
            />
            <span
              className={`flex size-5 items-center justify-center rounded-[6px] border transition-colors ${
                keepSignedIn ? 'border-plug-600 bg-plug-600 text-white' : 'border-border-strong bg-white'
              }`}
            >
              {keepSignedIn && <Check size={13} strokeWidth={3} aria-hidden="true" />}
            </span>
            <span className="text-sm text-body">Keep me signed in</span>
          </label>

          <Link to="/forgot-password" className="text-sm font-semibold text-plug-700 hover:text-plug-800">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" className="w-full" disabled={loading || googleLoading}>
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 size={16} className="animate-spin" /> Signing in…
            </span>
          ) : (
            'Sign in'
          )}
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-sm text-muted">
          New to SkulPlug?
          <Link to="/signup" className="font-semibold text-plug-700 hover:text-plug-800">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
