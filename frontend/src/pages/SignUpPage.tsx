import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Loader2, Wallet } from 'lucide-react'
import { Button } from '@/components/ui'
import { AuthLayout } from '@/features/auth/AuthLayout'
import { signUpWithEmail, signInWithGoogle } from '@/lib/useAuth'
import { deriveHandle } from '@/lib/userProfile'

export default function SignUpPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(true)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const trimmedName = name.trim()
  const firstName = trimmedName.split(/\s+/)[0]
  const previewWalletTitle = firstName ? `${firstName}'s wallet` : 'Your campus wallet'
  const previewHandle = trimmedName
    ? `@${deriveHandle(trimmedName)} · Devnet`
    : email.trim()
      ? `${email.trim()} · Devnet`
      : '7xKp…f9Qa · Devnet'

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const { error: authError } = await signUpWithEmail(email, password, name)
    setLoading(false)
    if (authError) {
      setError(authError.message)
      return
    }
    navigate('/onboarding', { replace: true, state: { name: trimmedName || undefined, email } })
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
      title={firstName ? `Welcome to SkulPlug, ${firstName}` : 'Create your account'}
      subtitle="Join your campus marketplace. It takes about a minute, and you can explore before adding any funds."
      footerNote="Your wallet keys stay with you. SkulPlug never holds your funds outside escrow."
      panelBadge="Step 1 of 4"
      panelTitle={firstName ? `${firstName}, your wallet comes with your account.` : 'Your wallet comes with your account.'}
      panelDescription="Connect a wallet you already use, or let SkulPlug create one for you. Either way, only you can approve payments."
      panelTrust={['Browse first', 'Fund later', 'Cancel anytime']}
      panelPreview={
        <div className="flex w-full max-w-[420px] flex-col gap-3.5 rounded-[20px] border border-white/10 bg-navy-800 p-6 shadow-panel">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-plug-600 text-white shadow-tile">
                <Wallet size={20} aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-0.5">
                <p className="font-display text-base font-semibold text-white">{previewWalletTitle}</p>
                <p className="text-xs text-white/60">{previewHandle}</p>
              </div>
            </div>
            <span className="rounded-full bg-success-solid/[0.18] px-2.5 py-1 text-xs font-semibold text-success-on-dark">
              Ready
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-[36px] font-bold tracking-[-1px] text-white">0.00</span>
            <span className="text-[13px] font-medium text-white/70">USDC</span>
          </div>
          <p className="text-[13px] text-white/60">No deposit needed to start exploring.</p>
        </div>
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
          {googleLoading ? 'Redirecting…' : 'Sign up with Google'}
        </button>

        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[13px] text-[#94a3b8]">or use your email</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-body">Full name</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tolu Adebayo"
            className="h-[50px] rounded-[10px] border border-border-strong bg-white px-4 text-[15px] text-ink placeholder:text-[#94a3b8] focus:border-plug-600 focus:outline-none focus:ring-4 focus:ring-plug-100"
          />
        </label>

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
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            className="h-[50px] rounded-[10px] border border-border-strong bg-white px-4 text-[15px] text-ink placeholder:text-[#94a3b8] focus:border-plug-600 focus:outline-none focus:ring-4 focus:ring-plug-100"
          />
        </label>

        <label className="flex cursor-pointer items-center gap-2.5 select-none">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            required
            className="sr-only"
          />
          <span
            className={`flex size-5 items-center justify-center rounded-[6px] border transition-colors ${
              agreed ? 'border-plug-600 bg-plug-600 text-white' : 'border-border-strong bg-white'
            }`}
          >
            {agreed && <Check size={13} strokeWidth={3} aria-hidden="true" />}
          </span>
          <span className="text-sm text-body">I agree to the Terms and Privacy Policy</span>
        </label>

        <Button type="submit" className="w-full" disabled={loading || googleLoading}>
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 size={16} className="animate-spin" /> Creating account…
            </span>
          ) : (
            'Create account'
          )}
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-sm text-muted">
          Already have an account?
          <Link to="/signin" className="font-semibold text-plug-700 hover:text-plug-800">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
