import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Check,
  GraduationCap,
  Info,
  Plus,
  ShoppingBag,
  Store,
  Upload,
  Wallet,
} from 'lucide-react'
import { Badge, Button, IconTile } from '@/components/ui'
import { Logo } from '@/components/layout/Logo'
import { useAuth } from '@/lib/AuthContext'
import { saveUserProfileMetadata } from '@/lib/useAuth'
import { deriveHandle, getInitials, getUserIdentity } from '@/lib/userProfile'

type AccountType = 'student' | 'business'
type WalletOption = 'create' | 'connect'

const STEP_LABELS = [
  'Step 2 of 4 · Account type',
  'Step 3 of 4 · Profile',
  'Step 4 of 4 · Wallet',
  'Setup complete',
]

const ACCOUNT_OPTIONS = [
  {
    id: 'student' as const,
    icon: GraduationCap,
    title: 'Student',
    description: 'Buy, sell, offer your skills, pay friends, and split bills.',
    bullets: [
      'Sell items and offer services',
      'Send, receive, and split payments',
      'Hire other students with escrow',
    ],
  },
  {
    id: 'business' as const,
    icon: Store,
    title: 'Campus business',
    description: 'For shops, canteens, print centres, and vendors on campus.',
    bullets: [
      'Accept QR payments at the counter',
      'Create charges and manage orders',
      'Track sales and offline payments',
    ],
  },
]

export default function OnboardingPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const identity = getUserIdentity(user)
  const stateName = (location.state as { name?: string } | null)?.name?.trim()
  const initialName = stateName || identity.fullName
  const initialHandle = stateName ? deriveHandle(stateName) : identity.handle

  const [step, setStep] = useState(0) // 0: Account type, 1: Profile, 2: Wallet, 3: All set
  const [accountType, setAccountType] = useState<AccountType>(
    identity.businessMode ? 'business' : 'student',
  )
  const [fullName, setFullName] = useState(initialName)
  const [university, setUniversity] = useState(identity.university)
  const [level, setLevel] = useState(identity.level)
  const [username, setUsername] = useState(initialHandle)
  const [walletOption, setWalletOption] = useState<WalletOption>('create')
  const [saving, setSaving] = useState(false)

  const initials = getInitials(fullName)
  const firstName = fullName.trim().split(/\s+/)[0] || identity.firstName
  const progressBars = step === 3 ? 4 : step + 2

  const handleCompleteSetup = async () => {
    setSaving(true)
    await saveUserProfileMetadata({
      fullName: fullName.trim() || initialName,
      handle: username.trim() || deriveHandle(fullName),
      university,
      level,
      accountType,
      walletOption,
    })
    setSaving(false)
    setStep(3)
  }

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ background: 'linear-gradient(180deg, #fff7f3 0%, #f8fafc 35%, #f8fafc 100%)' }}
    >
      <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-8 py-6 lg:px-25">
        <Logo />

        <div className="hidden flex-col items-center gap-2.5 sm:flex">
          <div className="flex gap-1.5">
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={idx}
                className={`h-1.5 w-16 rounded-full transition-colors ${
                  idx < progressBars ? 'bg-plug-600' : 'bg-border'
                }`}
              />
            ))}
          </div>
          <span className="text-[13px] font-medium text-muted">{STEP_LABELS[step]}</span>
        </div>

        <Link to="/" className="text-sm font-medium text-muted transition-colors hover:text-ink">
          Save and exit
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-[760px] flex-1 flex-col items-center justify-center px-6 pb-16 pt-6">
        {step === 0 && (
          <div className="flex w-full flex-col items-center gap-8">
            <div className="flex max-w-[680px] flex-col items-center gap-3 text-center">
              <Badge>Account type</Badge>
              <h1 className="font-display text-[38px] font-semibold leading-[1.15] tracking-[-1.2px] text-ink">
                How will you use SkulPlug?
              </h1>
              <p className="max-w-[560px] text-[17px] leading-[1.55] text-muted">
                Every account can buy and sell. A business profile adds tools for charges, orders, and sales tracking.
              </p>
            </div>

            <div className="grid w-full max-w-[700px] grid-cols-1 gap-5 sm:grid-cols-2">
              {ACCOUNT_OPTIONS.map((opt) => {
                const selected = accountType === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAccountType(opt.id)}
                    className={`flex cursor-pointer flex-col items-start gap-[18px] rounded-[18px] border p-7 text-left transition-colors ${
                      selected ? 'border-plug-600 bg-[#fff8f5]' : 'border-border bg-white hover:border-border-strong'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <IconTile
                        icon={opt.icon}
                        size={24}
                        className={`size-[52px] rounded-[14px] ${
                          selected ? 'bg-plug-600 text-white' : 'border bg-surface text-muted'
                        }`}
                      />
                      <span
                        className={`flex size-[22px] items-center justify-center rounded-full border ${
                          selected ? 'border-plug-600' : 'border-border-strong'
                        }`}
                      >
                        {selected && <span className="size-3 rounded-full bg-plug-600" />}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <h2 className="font-display text-[22px] font-semibold text-ink">{opt.title}</h2>
                      <p className="text-[15px] leading-[1.5] text-muted">{opt.description}</p>
                    </div>

                    <hr className={`w-full ${selected ? 'border-plug-100' : 'border-border'}`} />

                    <ul className="flex flex-col gap-2.5">
                      {opt.bullets.map((b) => (
                        <li key={b} className="flex items-center gap-2.5 text-sm font-medium text-body">
                          <Check size={16} className={selected ? 'text-plug-600' : 'text-muted'} aria-hidden="true" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </button>
                )
              })}
            </div>

            <p className="flex items-center gap-2 text-sm text-muted">
              <Info size={16} aria-hidden="true" />
              You can add a business profile later from Settings.
            </p>

            <div className="flex w-full max-w-[700px] items-center justify-between">
              <Button variant="secondary" onClick={() => navigate('/signup')}>
                Back
              </Button>
              <Button onClick={() => setStep(1)}>Continue</Button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="flex w-full max-w-[640px] flex-col items-center gap-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <Badge>Your profile</Badge>
              <h1 className="font-display text-[38px] font-semibold leading-[1.15] tracking-[-1.2px] text-ink">
                Tell your campus who you are
              </h1>
              <p className="max-w-[560px] text-[17px] leading-[1.55] text-muted">
                This is what buyers and sellers see. Your university helps us show listings near you.
              </p>
            </div>

            <div className="flex w-full flex-col gap-[18px] rounded-[20px] border bg-white p-8">
              <div className="flex items-center gap-[18px]">
                <span className="flex size-16 items-center justify-center rounded-full bg-plug-100 font-display text-[22px] font-bold text-plug-700">
                  {initials}
                </span>
                <div className="flex flex-col items-start gap-2">
                  <button
                    type="button"
                    className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-border-strong bg-white px-4 text-sm font-semibold text-ink hover:bg-surface"
                  >
                    <Upload size={16} aria-hidden="true" />
                    Upload photo
                  </button>
                  <span className="text-[13px] text-[#94a3b8]">JPG or PNG, up to 5 MB. Optional.</span>
                </div>
              </div>

              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-body">Full name</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-[50px] rounded-[10px] border border-border-strong bg-white px-4 text-[15px] text-ink focus:border-plug-600 focus:outline-none focus:ring-4 focus:ring-plug-100"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-body">University</span>
                  <input
                    type="text"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    className="h-[50px] rounded-[10px] border border-border-strong bg-white px-4 text-[15px] text-ink focus:border-plug-600 focus:outline-none focus:ring-4 focus:ring-plug-100"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-body">Level / Department</span>
                  <input
                    type="text"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="h-[50px] rounded-[10px] border border-border-strong bg-white px-4 text-[15px] text-ink focus:border-plug-600 focus:outline-none focus:ring-4 focus:ring-plug-100"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-body">Username</span>
                <div className="flex h-[50px] items-center justify-between rounded-[10px] border border-plug-600 bg-white px-4">
                  <div className="flex flex-1 items-center gap-0.5 text-[15px]">
                    <span className="text-muted">@</span>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.replace(/\s+/g, '_').toLowerCase())}
                      className="w-full text-ink focus:outline-none"
                    />
                  </div>
                  <span className="flex size-[22px] items-center justify-center rounded-full bg-success-bg text-success">
                    <Check size={13} strokeWidth={3} aria-hidden="true" />
                  </span>
                </div>
                <span className="text-[13px] font-medium text-success">
                  @{username || 'tolu_a'} is available. People can pay you with this username.
                </span>
              </label>
            </div>

            <div className="flex w-full items-center justify-between">
              <Button variant="secondary" onClick={() => setStep(0)}>
                Back
              </Button>
              <Button onClick={() => setStep(2)}>Continue</Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex w-full max-w-[640px] flex-col items-center gap-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <Badge>Wallet</Badge>
              <h1 className="font-display text-[38px] font-semibold leading-[1.15] tracking-[-1.2px] text-ink">
                Set up your wallet
              </h1>
              <p className="max-w-[560px] text-[17px] leading-[1.55] text-muted">
                Your wallet holds your balance and signs every payment. Only you can approve a transaction.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3.5">
              {[
                {
                  id: 'create' as const,
                  title: 'Create a SkulPlug wallet',
                  badge: 'Recommended',
                  description:
                    'We create a secure wallet for you in seconds. Recover it any time with your account email.',
                },
                {
                  id: 'connect' as const,
                  title: 'Connect an existing wallet',
                  description:
                    'Already use Phantom, Solflare, or Backpack? Connect it and keep your current address.',
                },
              ].map((opt) => {
                const selected = walletOption === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setWalletOption(opt.id)}
                    className={`flex w-full cursor-pointer items-center gap-[18px] rounded-[18px] border p-6 text-left transition-colors ${
                      selected ? 'border-plug-600 bg-[#fff8f5]' : 'border-border bg-white hover:border-border-strong'
                    }`}
                  >
                    <IconTile
                      icon={Wallet}
                      size={24}
                      className={`size-[52px] rounded-[14px] ${
                        selected ? 'bg-plug-600 text-white' : 'border bg-surface text-muted'
                      }`}
                    />
                    <div className="flex flex-1 flex-col gap-1.5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-display text-[19px] font-semibold text-ink">{opt.title}</span>
                        {opt.badge && <Badge>{opt.badge}</Badge>}
                      </div>
                      <p className="text-[15px] leading-[1.5] text-muted">{opt.description}</p>
                    </div>
                    <span
                      className={`flex size-[22px] shrink-0 items-center justify-center rounded-full border ${
                        selected ? 'border-plug-600' : 'border-border-strong'
                      }`}
                    >
                      {selected && <span className="size-3 rounded-full bg-plug-600" />}
                    </span>
                  </button>
                )
              })}

              <div className="flex items-start gap-3 rounded-[14px] border border-[#fde68a] bg-pending-bg p-4 text-sm leading-[1.5] text-[#78350f]">
                <Info size={18} className="mt-0.5 shrink-0 text-pending" aria-hidden="true" />
                <p>
                  No deposit needed yet. During the pilot, SkulPlug runs on Solana Devnet, so test tokens are free and
                  have no real value.
                </p>
              </div>
            </div>

            <div className="flex w-full items-center justify-between">
              <Button variant="secondary" onClick={() => setStep(1)} disabled={saving}>
                Back
              </Button>
              <Button onClick={handleCompleteSetup} disabled={saving}>
                {saving ? 'Saving profile…' : 'Complete setup'}
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex w-full max-w-[640px] flex-col items-center gap-7 text-center">
            <span className="flex size-20 items-center justify-center rounded-full border border-[#bbf7d0] bg-success-bg text-success">
              <Check size={38} strokeWidth={2.5} aria-hidden="true" />
            </span>

            <div className="flex flex-col items-center gap-2.5">
              <h1 className="font-display text-[40px] font-semibold leading-[1.15] tracking-[-1.2px] text-ink">
                You’re all set, {firstName}
              </h1>
              <p className="max-w-[520px] text-[17px] leading-[1.55] text-muted">
                Your account and wallet are ready. Explore freely and fund your wallet whenever you need to.
              </p>
            </div>

            <div className="flex w-full flex-col items-center justify-between gap-4 rounded-[18px] border bg-white p-5 text-left sm:flex-row">
              <div className="flex items-center gap-3.5">
                <span className="flex size-[52px] items-center justify-center rounded-full bg-plug-100 font-display text-lg font-bold text-plug-700">
                  {initials}
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="font-display text-[17px] font-semibold text-ink">{fullName}</p>
                  <p className="text-[13px] text-muted">
                    @{username || 'tolu_a'} · {university} · {level}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border bg-surface px-3.5 py-2">
                <Wallet size={18} className="text-plug-600" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="text-[13px] font-semibold text-ink">7xKp…f9Qa</span>
                  <span className="text-xs text-muted">0.00 USDC · Devnet</span>
                </div>
              </div>
            </div>

            <div className="grid w-full grid-cols-1 gap-3.5 text-left sm:grid-cols-3">
              {[
                {
                  icon: ShoppingBag,
                  title: 'Explore the marketplace',
                  description: 'See what students are selling',
                },
                {
                  icon: Plus,
                  title: 'List your first item',
                  description: 'Takes under a minute',
                },
                {
                  icon: Wallet,
                  title: 'Fund your wallet',
                  description: 'Optional, add test USDC',
                },
              ].map(({ icon, title, description }) => (
                <div key={title} className="flex flex-col gap-3 rounded-2xl border bg-white p-5">
                  <IconTile icon={icon} size={20} className="size-10 rounded-xl bg-plug-50 text-plug-600" />
                  <div className="flex flex-col gap-1">
                    <p className="font-display text-base font-semibold leading-[1.3] text-ink">{title}</p>
                    <p className="text-[13px] text-muted">{description}</p>
                  </div>
                </div>
              ))}
            </div>

            <Button href="/dashboard" className="mt-1">
              Go to dashboard
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}
