import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Wallet } from 'lucide-react'
import { Button } from '@/components/ui'
import { AuthLayout } from '@/features/auth/AuthLayout'

export default function SignUpPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(true)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    navigate('/onboarding', { state: { name: name.trim() || 'Tolu Adebayo', email } })
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join your campus marketplace. It takes about a minute, and you can explore before adding any funds."
      footerNote="Your wallet keys stay with you. SkulPlug never holds your funds outside escrow."
      panelBadge="Step 1 of 4"
      panelTitle="Your wallet comes with your account."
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
                <p className="font-display text-base font-semibold text-white">Tolu’s wallet</p>
                <p className="text-xs text-white/60">7xKp…f9Qa · Devnet</p>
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

        <Button type="submit" className="w-full">
          Create account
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
