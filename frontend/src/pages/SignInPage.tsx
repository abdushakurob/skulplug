import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Clock, Users, Wallet } from 'lucide-react'
import { Button } from '@/components/ui'
import { AuthLayout } from '@/features/auth/AuthLayout'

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
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [keepSignedIn, setKeepSignedIn] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    navigate('/onboarding')
  }

  return (
    <AuthLayout
      title="Welcome back"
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
        <button
          type="button"
          onClick={() => navigate('/onboarding')}
          className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-border-strong bg-white text-[15px] font-semibold text-ink transition-colors hover:bg-surface"
        >
          <Wallet size={20} className="text-plug-600" aria-hidden="true" />
          Connect a Solana wallet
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

          <a href="#" className="text-sm font-semibold text-plug-700 hover:text-plug-800">
            Forgot password?
          </a>
        </div>

        <Button type="submit" className="w-full">
          Sign in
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
