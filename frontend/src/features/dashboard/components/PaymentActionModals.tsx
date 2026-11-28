import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowDownLeft,
  BookOpen,
  Check,
  Copy,
  Cpu,
  GraduationCap,
  Lamp,
  Loader2,
  Lock,
  MapPin,
  Palette,
  QrCode,
  Send,
  ShieldCheck,
  Trash2,
  Wifi,
  WifiOff,
  X,
  Zap,
} from 'lucide-react'
import { useWallet } from '@/lib/wallet'
import { useDashboard } from '../store'
import type { Listing, ListingCategory } from '../types'
import {
  CATEGORY_STYLES,
  formatNgnFromUsdc,
  formatSol,
  formatUsdc,
  generateQrMatrix,
  getInitials,
  shortenAddress,
} from '../utils'

const QUICK_CONTACTS = ['@tunde_gk', '@zainab_dev', '@aminu_csc']

const CAMPUS_QR_PRESETS = [
  { merchant: 'Campus Print Shop', location: 'GK Gate', amount: '2.50' },
  { merchant: 'Cafeteria 2', location: 'Gidan Kwano', amount: '1.80' },
  { merchant: 'Bookstore GK', location: 'Gidan Kwano', amount: '4.00' },
]

const ESCROW_STEPS = [
  { step: 1, label: 'Listed', desc: 'Verified campus item' },
  { step: 2, label: 'Agreed', desc: 'Price locked in USDC' },
  { step: 3, label: 'In Escrow', desc: 'Funds held safely' },
  { step: 4, label: 'Meet & Release', desc: 'Seller paid at pickup' },
]

function useEscapeClose(active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [active, onClose])
}

function CategoryIcon({ category, className }: { category: ListingCategory; className?: string }) {
  switch (category) {
    case 'Textbooks':
      return <BookOpen className={className} />
    case 'Electronics':
      return <Cpu className={className} />
    case 'Tutoring':
      return <GraduationCap className={className} />
    case 'Design gigs':
      return <Palette className={className} />
    case 'Dorm gear':
      return <Lamp className={className} />
  }
}

/* -------------------------------------------------------------------------- */
/* 1. SendPaymentModal                                                        */
/* -------------------------------------------------------------------------- */

export function SendPaymentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEscapeClose(open, onClose)
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="send-payment-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
    >
      <SendPaymentContent onClose={onClose} />
    </div>
  )
}

function SendPaymentContent({ onClose }: { onClose: () => void }) {
  const { usdcBalance, sendCampusUsdc, recordOnChainSolSend, pushToast } = useDashboard()
  const wallet = useWallet()

  const [rail, setRail] = useState<'usdc' | 'sol'>('usdc')
  const [recipient, setRecipient] = useState('')
  const [amount, setAmount] = useState('')
  const [memo, setMemo] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const parsedAmount = Number.parseFloat(amount)
  const hasValidAmount = Number.isFinite(parsedAmount) && parsedAmount > 0

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const target = recipient.trim()
    if (!target) {
      setError(
        rail === 'usdc'
          ? 'Enter a campus @handle or recipient name.'
          : 'Enter a valid Solana Devnet public key.',
      )
      return
    }
    if (!hasValidAmount) {
      setError('Enter an amount greater than 0.')
      return
    }

    if (rail === 'usdc') {
      const ok = sendCampusUsdc(target, Number(parsedAmount.toFixed(2)), memo.trim())
      if (ok) onClose()
      return
    }

    if (!wallet.connected) {
      setError('Connect a Solana Devnet wallet first to send on-chain SOL.')
      return
    }

    setSubmitting(true)
    const res = await wallet.sendDevnetSol(target, parsedAmount)
    setSubmitting(false)

    if (!res.ok) {
      setError(res.message)
      pushToast('SOL transfer failed', res.message, 'error')
      return
    }

    recordOnChainSolSend(target, parsedAmount, res.signature ?? '')
    pushToast(
      'Devnet SOL sent!',
      `${parsedAmount} SOL transferred to ${shortenAddress(target, 5)}.`,
      'success',
    )
    onClose()
  }

  return (
    <div className="w-full max-w-[480px] rounded-[22px] bg-white p-6 shadow-2xl">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-plug-50 text-plug-600">
            <Send className="h-4 w-4" />
          </div>
          <h2 id="send-payment-title" className="font-display text-[20px] font-bold text-ink">
            Send Payment
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Mode toggle */}
      <div className="mt-4 grid grid-cols-2 rounded-full bg-surface p-1">
        <button
          type="button"
          onClick={() => {
            setRail('usdc')
            setRecipient('')
            setError('')
          }}
          className={`h-9 rounded-full text-xs font-semibold transition-all ${
            rail === 'usdc'
              ? 'bg-white text-ink shadow-tile'
              : 'text-muted hover:text-ink'
          }`}
        >
          Campus USDC
        </button>
        <button
          type="button"
          onClick={() => {
            setRail('sol')
            setRecipient('')
            setError('')
          }}
          className={`h-9 rounded-full text-xs font-semibold transition-all ${
            rail === 'sol'
              ? 'bg-white text-ink shadow-tile'
              : 'text-muted hover:text-ink'
          }`}
        >
          Solana Devnet SOL
        </button>
      </div>

      {/* Available balance strip */}
      <div className="mt-4 flex items-center justify-between rounded-2xl bg-surface px-4 py-3">
        <span className="text-xs font-medium text-muted">
          {rail === 'usdc' ? 'Available Campus Balance' : 'Connected Devnet Balance'}
        </span>
        <span className="font-display text-sm font-bold text-ink">
          {rail === 'usdc'
            ? formatUsdc(usdcBalance)
            : wallet.connected
              ? `${formatSol(wallet.solBalance)} SOL`
              : 'Wallet not connected'}
        </span>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="send-recipient"
            className="mb-1.5 block text-[13px] font-semibold text-body"
          >
            {rail === 'usdc' ? 'Recipient (@handle or Student)' : 'Solana Recipient Public Key'}
          </label>
          <input
            id="send-recipient"
            type="text"
            required
            autoFocus
            value={recipient}
            onChange={(e) => {
              setRecipient(e.target.value)
              if (error) setError('')
            }}
            placeholder={
              rail === 'usdc'
                ? 'e.g., @tunde_gk'
                : 'Paste Base58 Solana Devnet address...'
            }
            className="h-11 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
          />

          {rail === 'usdc' && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-muted">Quick send:</span>
              {QUICK_CONTACTS.map((handle) => (
                <button
                  key={handle}
                  type="button"
                  onClick={() => setRecipient(handle)}
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                    recipient === handle
                      ? 'border-plug-600 bg-plug-50 text-plug-700'
                      : 'border-border bg-surface text-body hover:border-border-strong'
                  }`}
                >
                  {handle}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="send-amount"
            className="mb-1.5 block text-[13px] font-semibold text-body"
          >
            {rail === 'usdc' ? 'Amount (USDC)' : 'Amount (SOL)'}
          </label>
          <input
            id="send-amount"
            type="number"
            inputMode="decimal"
            step={rail === 'usdc' ? '0.1' : '0.01'}
            min={rail === 'usdc' ? '0.1' : '0.0001'}
            required
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value)
              if (error) setError('')
            }}
            placeholder={rail === 'usdc' ? 'e.g., 5.00' : 'e.g., 0.05'}
            className="h-11 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
          />
          <p className="mt-1.5 text-xs text-muted">
            {rail === 'usdc'
              ? hasValidAmount
                ? `≈ ${formatNgnFromUsdc(parsedAmount)} • Zero campus transfer fee`
                : '≈ ₦0 • Instant campus transfer'
              : 'Real on-chain SystemProgram.transfer on Solana Devnet'}
          </p>
        </div>

        {rail === 'usdc' && (
          <div>
            <label
              htmlFor="send-memo"
              className="mb-1.5 flex items-center justify-between text-[13px] font-semibold text-body"
            >
              <span>Memo / Note</span>
              <span className="text-xs font-normal text-muted">Optional</span>
            </label>
            <input
              id="send-memo"
              type="text"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="e.g., Lab manual share, Lunch at Cafeteria 2"
              className="h-11 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
            />
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl bg-plug-50 px-3 py-2.5 text-xs font-medium text-plug-700"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-full border border-border-strong bg-white px-5 text-sm font-semibold text-body transition-colors hover:bg-surface"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-plug-600 px-5 text-sm font-semibold text-white shadow-button transition-colors hover:bg-plug-700 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : rail === 'usdc' ? (
              'Send USDC'
            ) : (
              'Send Devnet SOL'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* 2. ScanQrModal                                                             */
/* -------------------------------------------------------------------------- */

export function ScanQrModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEscapeClose(open, onClose)
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scan-qr-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
    >
      <ScanQrContent onClose={onClose} />
    </div>
  )
}

function ScanQrContent({ onClose }: { onClose: () => void }) {
  const {
    isOfflineSimulated,
    usdcBalance,
    offlineReserveUsdc,
    queuedOfflineTotal,
    sendCampusUsdc,
    queueOfflinePayment,
  } = useDashboard()

  const [mode, setMode] = useState<'online' | 'offline'>(
    isOfflineSimulated ? 'offline' : 'online',
  )
  const [merchant, setMerchant] = useState(CAMPUS_QR_PRESETS[0].merchant)
  const [location, setLocation] = useState(CAMPUS_QR_PRESETS[0].location)
  const [amount, setAmount] = useState(CAMPUS_QR_PRESETS[0].amount)
  const [error, setError] = useState('')

  const parsedAmount = Number.parseFloat(amount)
  const remainingReserve = Math.max(0, Number((offlineReserveUsdc - queuedOfflineTotal).toFixed(2)))

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!merchant.trim()) {
      setError('Select a campus merchant or enter a merchant name.')
      return
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter a valid amount greater than 0 USDC.')
      return
    }

    const rounded = Number(parsedAmount.toFixed(2))
    const ok =
      mode === 'offline'
        ? queueOfflinePayment(merchant.trim(), location.trim() || 'Gidan Kwano', rounded)
        : sendCampusUsdc(merchant.trim(), rounded, `QR Pay (${location.trim() || 'Campus'})`)

    if (ok) onClose()
  }

  return (
    <div className="max-h-[90vh] w-full max-w-[490px] overflow-y-auto rounded-[22px] bg-white p-6 shadow-2xl">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-plug-50 text-plug-600">
            <QrCode className="h-4 w-4" />
          </div>
          <div>
            <h2 id="scan-qr-title" className="font-display text-[20px] font-bold text-ink">
              Scan Campus QR
            </h2>
            <p className="text-xs text-muted">Pick a campus counter QR or enter merchant details</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Mode toggle */}
      <div className="mt-4 grid grid-cols-2 rounded-full bg-surface p-1">
        <button
          type="button"
          onClick={() => setMode('online')}
          className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-all ${
            mode === 'online' ? 'bg-white text-ink shadow-tile' : 'text-muted hover:text-ink'
          }`}
        >
          <Wifi className="h-3.5 w-3.5" />
          Pay Online Now
        </button>
        <button
          type="button"
          onClick={() => setMode('offline')}
          className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-all ${
            mode === 'offline' ? 'bg-navy-900 text-white shadow-tile' : 'text-muted hover:text-ink'
          }`}
        >
          <WifiOff className="h-3.5 w-3.5" />
          Sign & Queue Offline QR
        </button>
      </div>

      {isOfflineSimulated && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-pending-bg px-3 py-2 text-xs font-medium text-pending">
          <WifiOff className="h-3.5 w-3.5 shrink-0" />
          <span>Offline mode is active — defaulted to Sign &amp; Queue Offline QR.</span>
        </div>
      )}

      {/* Quick presets */}
      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
          Detected Campus Merchant QRs
        </p>
        <div className="space-y-2">
          {CAMPUS_QR_PRESETS.map((preset) => {
            const active =
              merchant === preset.merchant &&
              location === preset.location &&
              amount === preset.amount
            return (
              <button
                key={preset.merchant}
                type="button"
                onClick={() => {
                  setMerchant(preset.merchant)
                  setLocation(preset.location)
                  setAmount(preset.amount)
                  setError('')
                }}
                className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-plug-600 bg-plug-50/70'
                    : 'border-border bg-white hover:border-border-strong hover:bg-surface'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-ink">{preset.merchant}</p>
                  <p className="text-xs text-muted">{preset.location}</p>
                </div>
                <span className="rounded-full bg-surface px-2.5 py-1 font-display text-xs font-bold text-ink">
                  {preset.amount} USDC
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Custom payload form */}
      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="qr-merchant" className="mb-1 block text-xs font-semibold text-body">
              Merchant Name
            </label>
            <input
              id="qr-merchant"
              type="text"
              required
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              placeholder="e.g., Campus Print Shop"
              className="h-10 w-full rounded-xl border border-border-strong bg-white px-3 text-sm text-ink focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
            />
          </div>
          <div>
            <label htmlFor="qr-location" className="mb-1 block text-xs font-semibold text-body">
              Campus Spot
            </label>
            <input
              id="qr-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., GK Gate"
              className="h-10 w-full rounded-xl border border-border-strong bg-white px-3 text-sm text-ink focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
            />
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="qr-amount" className="text-xs font-semibold text-body">
              Amount (USDC)
            </label>
            <span className="text-[11px] text-muted">
              {mode === 'offline'
                ? `Offline Reserve left: ${formatUsdc(remainingReserve)}`
                : `Available: ${formatUsdc(usdcBalance)}`}
            </span>
          </div>
          <input
            id="qr-amount"
            type="number"
            inputMode="decimal"
            step="0.1"
            min="0.1"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="h-10 w-full rounded-xl border border-border-strong bg-white px-3 text-sm text-ink focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
          />
          {Number.isFinite(parsedAmount) && parsedAmount > 0 && (
            <p className="mt-1 text-xs text-muted">
              ≈ {formatNgnFromUsdc(parsedAmount)}
              {mode === 'offline' ? ' • Signed locally & queued for auto-settlement' : ''}
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-plug-50 px-3 py-2 text-xs font-medium text-plug-700">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-full border border-border-strong bg-white px-5 text-sm font-semibold text-body transition-colors hover:bg-surface"
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`h-10 rounded-full px-5 text-sm font-semibold text-white shadow-button transition-colors ${
              mode === 'offline'
                ? 'bg-navy-900 hover:bg-navy-800'
                : 'bg-plug-600 hover:bg-plug-700'
            }`}
          >
            {mode === 'offline' ? 'Sign & Queue Offline' : 'Pay Online Now'}
          </button>
        </div>
      </form>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* 3. RequestPaymentModal                                                     */
/* -------------------------------------------------------------------------- */

export function RequestPaymentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEscapeClose(open, onClose)
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-payment-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
    >
      <RequestPaymentContent onClose={onClose} />
    </div>
  )
}

function RequestPaymentContent({ onClose }: { onClose: () => void }) {
  const { profile, receiveIncomingPayment, pushToast } = useDashboard()

  const [amount, setAmount] = useState('5.00')
  const [memo, setMemo] = useState('Campus payment')
  const [copied, setCopied] = useState(false)

  const parsedAmount = Number.parseFloat(amount)
  const validAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0

  const qrPayload = `skulplug://pay?to=${profile.handle}&amount=${amount}&memo=${memo}`
  const qrMatrix = useMemo(() => generateQrMatrix(qrPayload), [qrPayload])

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(qrPayload)
      setCopied(true)
      pushToast('Payment link copied', qrPayload, 'info')
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      pushToast('Copy failed', 'Could not copy payment link.', 'error')
    }
  }

  const handleSimulateIncoming = () => {
    if (validAmount <= 0) {
      pushToast('Enter a valid amount', 'Request amount must be greater than 0 USDC.', 'error')
      return
    }
    receiveIncomingPayment('@fatima_b', Number(validAmount.toFixed(2)), memo.trim())
    onClose()
  }

  return (
    <div className="max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-[22px] bg-white p-6 shadow-2xl">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-success-bg text-success">
            <ArrowDownLeft className="h-4 w-4" />
          </div>
          <div>
            <h2 id="request-payment-title" className="font-display text-[20px] font-bold text-ink">
              Request Payment
            </h2>
            <p className="text-xs text-muted">Share your SkulPlug QR to get paid instantly</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Live QR Preview */}
      <div className="mt-5 flex flex-col items-center rounded-2xl border border-border bg-surface p-5">
        <div className="relative rounded-2xl bg-white p-3.5 shadow-tile">
          <svg
            viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
            className="h-44 w-44"
            role="img"
            aria-label={`SkulPlug payment QR code for ${profile.handle}`}
          >
            <rect width={qrMatrix.length} height={qrMatrix.length} fill="#ffffff" />
            {qrMatrix.map((row, r) =>
              row.map((filled, c) =>
                filled ? (
                  <rect
                    key={`${r}-${c}`}
                    x={c}
                    y={r}
                    width={1}
                    height={1}
                    rx={0.18}
                    fill="#071b4a"
                  />
                ) : null,
              ),
            )}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-white bg-plug-600 font-display text-xs font-extrabold text-white shadow-md">
              SP
            </span>
          </div>
        </div>

        <div className="mt-3 text-center">
          <p className="text-xs font-semibold text-ink">
            {profile.fullName}{' '}
            <span className="font-normal text-muted">({profile.handle})</span>
          </p>
          <p className="mt-0.5 font-display text-base font-bold text-plug-600">
            {formatUsdc(validAmount)}{' '}
            <span className="text-xs font-medium text-muted">
              (≈ {formatNgnFromUsdc(validAmount)})
            </span>
          </p>
        </div>
      </div>

      {/* Inputs */}
      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="req-amount" className="mb-1 block text-xs font-semibold text-body">
            Amount (USDC)
          </label>
          <input
            id="req-amount"
            type="number"
            inputMode="decimal"
            step="0.1"
            min="0.1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g., 5.00"
            className="h-10 w-full rounded-xl border border-border-strong bg-white px-3 text-sm text-ink focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
          />
        </div>
        <div>
          <label htmlFor="req-memo" className="mb-1 block text-xs font-semibold text-body">
            Memo / Reason
          </label>
          <input
            id="req-memo"
            type="text"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="e.g., Hostel Wi-Fi split"
            className="h-10 w-full rounded-xl border border-border-strong bg-white px-3 text-sm text-ink focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={() => void handleCopyLink()}
          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-body transition-colors hover:bg-surface"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-success" />
              Link Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy Payment Link
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleSimulateIncoming}
          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-plug-600 px-4 text-xs font-semibold text-white shadow-button transition-colors hover:bg-plug-700"
        >
          <Zap className="h-3.5 w-3.5" />
          Simulate Incoming Payment
        </button>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* 4. ListingDetailModal                                                      */
/* -------------------------------------------------------------------------- */

export function ListingDetailModal({
  listing,
  onClose,
}: {
  listing: Listing | null
  onClose: () => void
}) {
  const { buyListingWithEscrow, deleteListing } = useDashboard()

  useEscapeClose(Boolean(listing), onClose)

  if (!listing) return null

  const style = CATEGORY_STYLES[listing.category]

  const handleBuy = () => {
    const ok = buyListingWithEscrow(listing)
    if (ok) onClose()
  }

  const handleRemove = () => {
    deleteListing(listing.id)
    onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="listing-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
    >
      <div className="max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-[22px] bg-white shadow-2xl">
        {/* Pastel Category Banner */}
        <div className={`relative flex items-center justify-between px-6 py-5 ${style.bg}`}>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90 shadow-tile">
              <CategoryIcon category={listing.category} className={`h-6 w-6 ${style.iconColor}`} />
            </div>
            <div>
              <span className={`text-xs font-bold uppercase tracking-wider ${style.iconColor}`}>
                {listing.category}
              </span>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-0.5 text-xs font-semibold text-body">
                  <MapPin className="h-3 w-3 text-plug-600" />
                  {listing.campus}
                </span>
                <span className="text-xs text-muted">{listing.createdAt}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-body transition-colors hover:bg-white hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <h2
            id="listing-detail-title"
            className="font-display text-[22px] font-bold leading-snug text-ink"
          >
            {listing.title}
          </h2>

          {/* Price + Seller */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Escrow Price
              </p>
              <p className="mt-0.5 font-display text-2xl font-extrabold text-ink">
                {formatUsdc(listing.priceUsdc)}
              </p>
              <p className="text-xs font-medium text-muted">
                ≈ {formatNgnFromUsdc(listing.priceUsdc)}
              </p>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl bg-white px-3 py-2 shadow-tile">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                {getInitials(listing.sellerName)}
              </div>
              <div>
                <p className="text-xs font-bold text-ink">{listing.sellerName}</p>
                <p className="text-[11px] text-muted">{listing.sellerHandle}</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="mt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Details</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-body">{listing.description}</p>
          </div>

          {/* 4-Step Escrow Protection Explainer */}
          <div className="mt-5 rounded-2xl border border-border bg-surface/80 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-success" />
              <h3 className="text-xs font-bold text-ink">4-Step SkulPlug Escrow Protection</h3>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {ESCROW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-border bg-white p-2.5 text-center"
                >
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-plug-50 text-[11px] font-bold text-plug-600">
                    {item.step}
                  </span>
                  <p className="mt-1 text-xs font-bold text-ink">{item.label}</p>
                  <p className="mt-0.5 text-[10px] leading-tight text-muted">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer actions */}
          <div className="mt-6 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-full border border-border-strong bg-white px-5 text-sm font-semibold text-body transition-colors hover:bg-surface"
            >
              Close
            </button>

            {listing.isMine ? (
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-plug-200 bg-plug-50 px-5 text-sm font-semibold text-plug-700 transition-colors hover:bg-plug-100"
              >
                <Trash2 className="h-4 w-4" />
                Remove Listing
              </button>
            ) : (
              <button
                type="button"
                onClick={handleBuy}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-plug-600 px-5 text-sm font-semibold text-white shadow-button transition-colors hover:bg-plug-700"
              >
                <Lock className="h-4 w-4" />
                Buy with Escrow Protection
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
