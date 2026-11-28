import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Loader2, Mail } from 'lucide-react'
import { Logo } from '@/components/layout/Logo'
import { Button } from '@/components/ui'
import { resetPassword } from '@/lib/useAuth'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const { error: authError } = await resetPassword(email)
    setLoading(false)
    if (authError) {
      setError(authError.message)
      return
    }
    setSent(true)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4">
      <div className="w-full max-w-[420px] rounded-[24px] border border-border bg-white p-10 shadow-sm">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        {sent ? (
          <div className="flex flex-col items-center gap-5 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-plug-100 text-plug-600">
              <Mail size={28} />
            </span>
            <div className="flex flex-col gap-1.5">
              <h1 className="font-display text-[22px] font-bold text-ink">Check your inbox</h1>
              <p className="text-sm text-muted">
                We sent a password reset link to <strong className="text-ink">{email}</strong>. It may take a minute to arrive.
              </p>
            </div>
            <Link
              to="/signin"
              className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-plug-700 hover:text-plug-800"
            >
              <ArrowLeft size={15} /> Back to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <h1 className="font-display text-[22px] font-bold text-ink">Reset your password</h1>
              <p className="text-sm text-muted">
                Enter your campus email and we'll send you a link to reset your password.
              </p>
            </div>

            {error && (
              <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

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

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 size={16} className="animate-spin" /> Sending…
                </span>
              ) : (
                'Send reset link'
              )}
            </Button>

            <Link
              to="/signin"
              className="flex items-center justify-center gap-1.5 text-sm font-semibold text-plug-700 hover:text-plug-800"
            >
              <ArrowLeft size={15} /> Back to sign in
            </Link>
          </form>
        )}
      </div>
    </div>
  )
}
