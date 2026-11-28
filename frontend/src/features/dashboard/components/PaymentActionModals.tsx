import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import {
  AlertCircle,
  ArrowDownLeft,
  BookOpen,
  Check,
  Copy,
  Cpu,
  ExternalLink,
  GraduationCap,
  Lamp,
  Loader2,
  Lock,
  MapPin,
  Palette,
  QrCode,
  Radio,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react'
import { useWallet } from '@/lib/wallet'
import { useDashboard } from '../store'
import type { Listing, ListingCategory } from '../types'
import {
  CATEGORY_STYLES,
  buildSolanaPayUri,
  explorerTxUrl,
  formatRelativeDate,
  formatSolWithUnit,
  getInitials,
  isValidSolanaAddress,
  parseSolanaPayUri,
  shortenAddress,
} from '../utils'
import { QrCodeImage } from './QrCodeImage'
import { QrScannerBox } from './QrScannerBox'

const ESCROW_STEPS = [
  { step: 1, label: 'Listed', desc: 'Campus listing' },
  { step: 2, label: 'Agreed', desc: 'Price in SOL' },
  { step: 3, label: 'In Escrow', desc: 'Funded on Devnet' },
  { step: 4, label: 'Meet & Release', desc: 'Confirmed pickup' },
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

function ModalBackdrop({
  labelledBy,
  onClose,
  children,
}: {
  labelledBy: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
    >
      {children}
    </div>
  )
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
/* 1. FundWalletModal                                                         */
/* -------------------------------------------------------------------------- */

export function FundWalletModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEscapeClose(open, onClose)
  if (!open) return null

  return (
    <ModalBackdrop labelledBy="fund-wallet-title" onClose={onClose}>
      <FundWalletContent onClose={onClose} />
    </ModalBackdrop>
  )
}

function FundWalletContent({ onClose }: { onClose: () => void }) {
  const wallet = useWallet()
  const { pushToast } = useDashboard()

  const [copied, setCopied] = useState(false)
  const [airdropping, setAirdropping] = useState(false)
  const [airdropResult, setAirdropResult] = useState<{
    ok: boolean
    message: string
    explorerUrl?: string
  } | null>(null)

  const handleCopyAddress = async () => {
    if (!wallet.address) return
    try {
      await navigator.clipboard.writeText(wallet.address)
      setCopied(true)
      pushToast('Wallet address copied', shortenAddress(wallet.address, 6), 'info')
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      pushToast('Copy failed', 'Could not copy wallet address.', 'error')
    }
  }

  const handleAirdrop = async () => {
    if (!wallet.connected || airdropping) return
    setAirdropping(true)
    setAirdropResult(null)
    const res = await wallet.requestDevnetAirdrop(1)
    setAirdropping(false)

    const explorerUrl = res.signature ? explorerTxUrl(res.signature) : undefined
    setAirdropResult({
      ok: res.ok,
      message: res.message,
      explorerUrl,
    })

    if (res.ok) {
      pushToast('1 Test SOL Airdropped!', res.message, 'success', explorerUrl)
    } else {
      pushToast('Airdrop request failed', res.message, 'error')
    }
  }

  return (
    <div className="max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-[22px] bg-white p-6 shadow-2xl">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-plug-50 text-plug-600">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 id="fund-wallet-title" className="font-display text-[20px] font-bold text-ink">
              Fund Devnet Wallet
            </h2>
            <p className="text-xs text-muted">Deposit SOL or request a free Devnet airdrop</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {!wallet.connected ? (
        <div className="mt-5 rounded-2xl border border-border bg-surface p-5 text-center">
          <p className="text-sm font-semibold text-ink">No Solana wallet connected</p>
          <p className="mt-1 text-xs text-muted">
            Connect Phantom, Solflare, or Backpack first to view your deposit QR and request Devnet
            SOL.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-4 h-9 cursor-pointer rounded-full bg-ink px-5 text-xs font-semibold text-white hover:bg-navy-800"
          >
            Close
          </button>
        </div>
      ) : (
        <>
          <div className="mt-5 flex flex-col items-center rounded-2xl border border-border bg-surface p-5">
            <QrCodeImage
              value={wallet.address}
              size={184}
              alt={`Solana address QR for ${wallet.address}`}
            />
            <p className="mt-3 text-xs font-medium text-muted">
              Current Balance:{' '}
              <span className="font-bold text-ink">{formatSolWithUnit(wallet.solBalance)}</span>
            </p>
            <div className="mt-2.5 flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-white px-3 py-2">
              <code title={wallet.address} className="truncate font-mono text-xs text-ink">
                {wallet.address}
              </code>
              <button
                type="button"
                onClick={() => void handleCopyAddress()}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:bg-border/50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-success" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          {airdropResult && (
            <div
              role="status"
              className={`mt-4 rounded-2xl border p-3.5 text-xs ${
                airdropResult.ok
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-plug-200 bg-plug-50 text-plug-800'
              }`}
            >
              <p className="font-medium leading-relaxed">{airdropResult.message}</p>
              {airdropResult.explorerUrl && (
                <a
                  href={airdropResult.explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-900"
                >
                  View on Solana Explorer
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          )}

          <div className="mt-4 space-y-2.5">
            <button
              type="button"
              disabled={airdropping}
              onClick={() => void handleAirdrop()}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-plug-600 px-5 text-sm font-semibold text-white shadow-button transition-colors hover:bg-plug-700 disabled:opacity-60"
            >
              {airdropping ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Requesting 1 Test SOL...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Request 1 Test SOL Airdrop
                </>
              )}
            </button>

            <a
              href="https://faucet.solana.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-body transition-colors hover:bg-surface"
            >
              Devnet RPC rate-limited? Open faucet.solana.com
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* 2. SendPaymentModal                                                        */
/* -------------------------------------------------------------------------- */

export function SendPaymentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEscapeClose(open, onClose)
  if (!open) return null

  return (
    <ModalBackdrop labelledBy="send-payment-title" onClose={onClose}>
      <SendPaymentContent onClose={onClose} />
    </ModalBackdrop>
  )
}

function SendPaymentContent({ onClose }: { onClose: () => void }) {
  const wallet = useWallet()
  const { isOnline, profile, queueOfflinePayment, pushToast } = useDashboard()

  const [showScanner, setShowScanner] = useState(false)
  const [recipient, setRecipient] = useState('')
  const [amount, setAmount] = useState('')
  const [merchant, setMerchant] = useState('')
  const [memo, setMemo] = useState('')
  const [submittingMode, setSubmittingMode] = useState<'online' | 'offline' | null>(null)
  const [error, setError] = useState('')
  const [signedRelayQr, setSignedRelayQr] = useState<{
    payload: string
    recipient: string
    amountSol: number
  } | null>(null)
  const [copiedPayload, setCopiedPayload] = useState(false)

  const parsedAmount = Number.parseFloat(amount)
  const hasValidAmount = Number.isFinite(parsedAmount) && parsedAmount > 0

  const handleQrDecoded = (raw: string) => {
    const parsed = parseSolanaPayUri(raw)
    if (!parsed) {
      setError('Could not find a valid Solana address or Solana Pay URI in that QR code.')
      return
    }
    setRecipient(parsed.recipient)
    if (parsed.amount && parsed.amount > 0) setAmount(parsed.amount.toString())
    if (parsed.label) setMerchant(parsed.label)
    if (parsed.memo) setMemo(parsed.memo)
    else if (parsed.message) setMemo(parsed.message)
    setShowScanner(false)
    setError('')
    pushToast('Solana Pay QR decoded', `Recipient ${shortenAddress(parsed.recipient, 5)} filled.`, 'info')
  }

  const validateInputs = (): string | null => {
    if (!wallet.connected) return 'Connect your Solana wallet first.'
    if (!isValidSolanaAddress(recipient)) return 'Enter a valid Solana Devnet recipient address.'
    if (!hasValidAmount) return 'Enter a valid SOL amount greater than 0.'
    return null
  }

  const handleSendOnline = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submittingMode) return
    const validationError = validateInputs()
    if (validationError) {
      setError(validationError)
      return
    }
    if (!isOnline) {
      setError('You are offline. Use "Sign Offline Relay QR" so a nearby online relayer can broadcast it.')
      return
    }

    setError('')
    setSubmittingMode('online')
    const target = recipient.trim()
    const res = await wallet.sendDevnetSol(target, parsedAmount)
    setSubmittingMode(null)

    if (!res.ok) {
      setError(res.message)
      pushToast('Devnet transfer failed', res.message, 'error')
      return
    }

    pushToast(
      'Devnet SOL sent!',
      `${formatSolWithUnit(parsedAmount)} transferred to ${shortenAddress(target, 5)}.`,
      'success',
      res.signature ? explorerTxUrl(res.signature) : undefined,
    )
    onClose()
  }

  const handleSignOfflineRelay = async () => {
    if (submittingMode) return
    const validationError = validateInputs()
    if (validationError) {
      setError(validationError)
      return
    }

    setError('')
    setSubmittingMode('offline')
    const item = await queueOfflinePayment({
      recipientWallet: recipient.trim(),
      merchant: merchant.trim() || 'Solana Recipient',
      location: profile.campus,
      amountSol: parsedAmount,
      memo: memo.trim(),
    })
    setSubmittingMode(null)

    if (!item?.voucherSignature) {
      setError('Could not sign offline relay transaction. Make sure your wallet is connected and has a cached blockhash.')
      return
    }

    setSignedRelayQr({
      payload: item.voucherSignature,
      recipient: item.recipientWallet,
      amountSol: item.amountSol,
    })
  }

  const handleCopyPayload = async () => {
    if (!signedRelayQr) return
    try {
      await navigator.clipboard.writeText(signedRelayQr.payload)
      setCopiedPayload(true)
      pushToast('Relay payload copied', 'Paste into any online relayer device to broadcast.', 'info')
      window.setTimeout(() => setCopiedPayload(false), 1800)
    } catch {
      pushToast('Copy failed', 'Could not access clipboard.', 'error')
    }
  }

  return (
    <div className="max-h-[90vh] w-full max-w-[500px] overflow-y-auto rounded-[22px] bg-white p-6 shadow-2xl">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-plug-50 text-plug-600">
            <Send className="h-4 w-4" />
          </div>
          <div>
            <h2 id="send-payment-title" className="font-display text-[20px] font-bold text-ink">
              Send SOL Payment
            </h2>
            <p className="text-xs text-muted">On-chain Devnet transfer or Offline Relay QR</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {signedRelayQr ? (
        <div className="mt-5 space-y-4">
          <div className="flex flex-col items-center rounded-2xl border border-navy-800/15 bg-surface p-5 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3 py-1 text-[11px] font-semibold text-white">
              <Radio className="h-3.5 w-3.5 text-plug-on-dark" />
              Signed Offline Relay QR Ready
            </span>
            <div className="mt-4">
              <QrCodeImage
                value={signedRelayQr.payload}
                size={210}
                alt="Signed offline Solana relay QR code"
              />
            </div>
            <p className="mt-3 text-xs font-semibold text-ink">
              {formatSolWithUnit(signedRelayQr.amountSol)} →{' '}
              <span className="font-mono">{shortenAddress(signedRelayQr.recipient, 6)}</span>
            </p>
            <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-muted">
              Have any nearby online relayer scan this QR code in their Relay tab to broadcast your
              pre-signed transaction to Solana Devnet.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleCopyPayload()}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-body hover:bg-surface"
            >
              {copiedPayload ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success" />
                  Payload Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Relay Payload
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full bg-ink px-4 text-xs font-semibold text-white hover:bg-navy-800"
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Balance strip + Scan QR toggle */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-surface px-4 py-3">
            <div>
              <span className="block text-[11px] font-medium text-muted">Connected Devnet Balance</span>
              <span className="font-display text-sm font-bold text-ink">
                {wallet.connected ? formatSolWithUnit(wallet.solBalance) : 'Wallet not connected'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowScanner((prev) => !prev)}
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                showScanner
                  ? 'border-plug-600 bg-plug-50 text-plug-700'
                  : 'border-border-strong bg-white text-ink hover:bg-white/80'
              }`}
            >
              <QrCode className="h-3.5 w-3.5" />
              {showScanner ? 'Hide Scanner' : 'Scan QR'}
            </button>
          </div>

          {showScanner && (
            <div className="mt-3">
              <QrScannerBox
                onDecoded={handleQrDecoded}
                hint="Scan a Solana Pay QR code to auto-fill recipient address and amount"
              />
            </div>
          )}

          <form onSubmit={(e) => void handleSendOnline(e)} className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="send-recipient"
                className="mb-1.5 block text-[13px] font-semibold text-body"
              >
                Recipient Solana Address
              </label>
              <input
                id="send-recipient"
                type="text"
                required
                value={recipient}
                onChange={(e) => {
                  setRecipient(e.target.value)
                  if (error) setError('')
                }}
                placeholder="Paste Base58 Solana Devnet address or Scan QR..."
                className="h-11 w-full rounded-xl border border-border-strong bg-white px-3.5 font-mono text-xs text-ink placeholder:font-sans placeholder:text-sm placeholder:text-muted/70 transition-colors focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="send-amount"
                  className="mb-1.5 block text-[13px] font-semibold text-body"
                >
                  Amount (SOL)
                </label>
                <input
                  id="send-amount"
                  type="number"
                  inputMode="decimal"
                  step="0.001"
                  min="0.0001"
                  required
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="e.g., 0.05"
                  className="h-11 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
                />
              </div>

              <div>
                <label
                  htmlFor="send-merchant"
                  className="mb-1.5 flex items-center justify-between text-[13px] font-semibold text-body"
                >
                  <span>Recipient Label</span>
                  <span className="text-[11px] font-normal text-muted">Optional</span>
                </label>
                <input
                  id="send-merchant"
                  type="text"
                  value={merchant}
                  onChange={(e) => setMerchant(e.target.value)}
                  placeholder="e.g., Campus Print Shop"
                  className="h-11 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="send-memo"
                className="mb-1.5 flex items-center justify-between text-[13px] font-semibold text-body"
              >
                <span>Memo</span>
                <span className="text-[11px] font-normal text-muted">Optional</span>
              </label>
              <input
                id="send-memo"
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="e.g., Lecture notes print"
                className="h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
              />
            </div>

            {!isOnline && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                <WifiOff className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Offline detected — use <strong>Sign Offline Relay QR</strong> to generate a
                  pre-signed transaction QR.
                </span>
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

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="submit"
                disabled={submittingMode !== null || !isOnline || !wallet.connected}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-plug-600 px-5 text-sm font-semibold text-white shadow-button transition-colors hover:bg-plug-700 disabled:cursor-not-allowed disabled:opacity-55"
              >
                {submittingMode === 'online' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Broadcasting on Devnet...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Now on Solana Devnet
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={submittingMode !== null || !wallet.connected}
                onClick={() => void handleSignOfflineRelay()}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-navy-900 px-5 text-xs font-semibold text-white transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-55"
              >
                {submittingMode === 'offline' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing Offline Relay QR...
                  </>
                ) : (
                  <>
                    <Radio className="h-4 w-4 text-plug-on-dark" />
                    Sign Offline Relay QR
                  </>
                )}
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* 3. ReceivePaymentModal                                                     */
/* -------------------------------------------------------------------------- */

export function ReceivePaymentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEscapeClose(open, onClose)
  if (!open) return null

  return (
    <ModalBackdrop labelledBy="receive-payment-title" onClose={onClose}>
      <ReceivePaymentContent onClose={onClose} />
    </ModalBackdrop>
  )
}

function ReceivePaymentContent({ onClose }: { onClose: () => void }) {
  const wallet = useWallet()
  const { profile, pushToast } = useDashboard()

  const [amount, setAmount] = useState('')
  const [memo, setMemo] = useState('')
  const [copiedUri, setCopiedUri] = useState(false)
  const [copiedAddr, setCopiedAddr] = useState(false)

  const parsedAmount = Number.parseFloat(amount)
  const validAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : undefined

  const solanaPayUri = wallet.address
    ? buildSolanaPayUri({
        recipient: wallet.address,
        amount: validAmount,
        label: profile.fullName,
        memo: memo.trim() || undefined,
      })
    : ''

  const handleCopy = async (text: string, type: 'uri' | 'addr') => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      if (type === 'uri') {
        setCopiedUri(true)
        pushToast('Solana Pay URI copied', 'Share or scan with any Solana wallet.', 'info')
        window.setTimeout(() => setCopiedUri(false), 1800)
      } else {
        setCopiedAddr(true)
        pushToast('Wallet address copied', shortenAddress(text, 6), 'info')
        window.setTimeout(() => setCopiedAddr(false), 1800)
      }
    } catch {
      pushToast('Copy failed', 'Could not access clipboard.', 'error')
    }
  }

  return (
    <div className="max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-[22px] bg-white p-6 shadow-2xl">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-success-bg text-success">
            <ArrowDownLeft className="h-4 w-4" />
          </div>
          <div>
            <h2 id="receive-payment-title" className="font-display text-[20px] font-bold text-ink">
              Receive via Solana Pay
            </h2>
            <p className="text-xs text-muted">Scannable by Phantom, Solflare, Backpack & SkulPlug</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {!wallet.connected ? (
        <div className="mt-5 rounded-2xl border border-border bg-surface p-5 text-center">
          <p className="text-sm font-semibold text-ink">Connect your Solana wallet first</p>
          <p className="mt-1 text-xs text-muted">
            A connected Solana Devnet wallet address is required to generate your Solana Pay QR
            code.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-4 h-9 cursor-pointer rounded-full bg-ink px-5 text-xs font-semibold text-white hover:bg-navy-800"
          >
            Close
          </button>
        </div>
      ) : (
        <>
          <div className="mt-5 flex flex-col items-center rounded-2xl border border-border bg-surface p-5">
            <QrCodeImage
              value={solanaPayUri}
              size={196}
              alt={`Solana Pay QR code for ${profile.fullName}`}
            />
            <div className="mt-3 text-center">
              <p className="text-xs font-semibold text-ink">
                {profile.fullName} <span className="font-normal text-muted">({profile.handle})</span>
              </p>
              <p className="mt-0.5 font-display text-base font-bold text-plug-600">
                {validAmount ? formatSolWithUnit(validAmount) : 'Any SOL amount'}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="recv-amount" className="mb-1 block text-xs font-semibold text-body">
                Amount (SOL, optional)
              </label>
              <input
                id="recv-amount"
                type="number"
                inputMode="decimal"
                step="0.001"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g., 0.1"
                className="h-10 w-full rounded-xl border border-border-strong bg-white px-3 text-sm text-ink focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
              />
            </div>
            <div>
              <label htmlFor="recv-memo" className="mb-1 block text-xs font-semibold text-body">
                Memo (optional)
              </label>
              <input
                id="recv-memo"
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="e.g., Hostel Wi-Fi split"
                className="h-10 w-full rounded-xl border border-border-strong bg-white px-3 text-sm text-ink focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
              />
            </div>
          </div>

          {/* Copyable URI & raw address */}
          <div className="mt-4 space-y-2">
            <div className="rounded-xl border border-border bg-surface px-3 py-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Solana Pay URI
              </p>
              <p className="mt-0.5 truncate font-mono text-[11px] text-ink" title={solanaPayUri}>
                {solanaPayUri}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface px-3 py-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Wallet Address
              </p>
              <p className="mt-0.5 truncate font-mono text-[11px] text-ink" title={wallet.address}>
                {wallet.address}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => void handleCopy(solanaPayUri, 'uri')}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-plug-600 px-4 text-xs font-semibold text-white shadow-button transition-colors hover:bg-plug-700"
            >
              {copiedUri ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  URI Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Solana Pay URI
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => void handleCopy(wallet.address, 'addr')}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-body transition-colors hover:bg-surface"
            >
              {copiedAddr ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success" />
                  Address Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Wallet Address
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* 4. RelayModal                                                              */
/* -------------------------------------------------------------------------- */

export function RelayModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEscapeClose(open, onClose)
  if (!open) return null

  return (
    <ModalBackdrop labelledBy="relay-modal-title" onClose={onClose}>
      <RelayModalContent onClose={onClose} />
    </ModalBackdrop>
  )
}

function RelayModalContent({ onClose }: { onClose: () => void }) {
  const wallet = useWallet()
  const { isOnline, profile, queueOfflinePayment, pushToast } = useDashboard()

  const [tab, setTab] = useState<'broadcast' | 'sign'>('broadcast')

  // Tab 1: Scan & Broadcast
  const [rawPayload, setRawPayload] = useState('')
  const [broadcasting, setBroadcasting] = useState(false)
  const [broadcastResult, setBroadcastResult] = useState<{
    ok: boolean
    message: string
    explorerUrl?: string
  } | null>(null)

  // Tab 2: Sign Offline QR
  const [signRecipient, setSignRecipient] = useState('')
  const [signAmount, setSignAmount] = useState('')
  const [signMemo, setSignMemo] = useState('')
  const [signing, setSigning] = useState(false)
  const [signError, setSignError] = useState('')
  const [generatedQr, setGeneratedQr] = useState<string | null>(null)
  const [copiedSigned, setCopiedSigned] = useState(false)

  const decoded = rawPayload.trim() ? wallet.inspectRelayPayload(rawPayload) : null

  const handleBroadcast = async () => {
    if (!decoded || broadcasting) return
    setBroadcasting(true)
    setBroadcastResult(null)
    const res = await wallet.broadcastRelayPayload(rawPayload)
    setBroadcasting(false)

    const explorerUrl = res.signature ? explorerTxUrl(res.signature) : undefined
    setBroadcastResult({ ok: res.ok, message: res.message, explorerUrl })

    if (res.ok) {
      pushToast('Relay broadcast confirmed!', res.message, 'success', explorerUrl)
    } else {
      pushToast('Relay broadcast failed', res.message, 'error')
    }
  }

  const handleSignOffline = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (signing) return
    setSignError('')

    if (!wallet.connected) {
      setSignError('Connect your Solana wallet first.')
      return
    }
    if (!isValidSolanaAddress(signRecipient)) {
      setSignError('Enter a valid Solana Devnet recipient address.')
      return
    }
    const parsed = Number.parseFloat(signAmount)
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setSignError('Enter an amount greater than 0 SOL.')
      return
    }

    setSigning(true)
    const item = await queueOfflinePayment({
      recipientWallet: signRecipient.trim(),
      merchant: 'Relay Payment',
      location: profile.campus,
      amountSol: parsed,
      memo: signMemo.trim(),
    })
    setSigning(false)

    if (!item?.voucherSignature) {
      setSignError('Unable to sign offline transaction. Ensure your wallet has a cached blockhash.')
      return
    }
    setGeneratedQr(item.voucherSignature)
  }

  const handleCopySigned = async () => {
    if (!generatedQr) return
    try {
      await navigator.clipboard.writeText(generatedQr)
      setCopiedSigned(true)
      pushToast('Relay payload copied', undefined, 'info')
      window.setTimeout(() => setCopiedSigned(false), 1800)
    } catch {
      pushToast('Copy failed', 'Could not access clipboard.', 'error')
    }
  }

  return (
    <div className="max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-[22px] bg-white p-6 shadow-2xl">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-plug-on-dark">
            <Radio className="h-4 w-4" />
          </div>
          <div>
            <h2 id="relay-modal-title" className="font-display text-[20px] font-bold text-ink">
              Offline QR Relay
            </h2>
            <p className="text-xs text-muted">
              Sign Solana transactions offline or broadcast a peer&apos;s QR on Devnet
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-4 grid grid-cols-2 rounded-full bg-surface p-1">
        <button
          type="button"
          onClick={() => setTab('broadcast')}
          className={`h-9 cursor-pointer rounded-full text-xs font-semibold transition-all ${
            tab === 'broadcast' ? 'bg-white text-ink shadow-tile' : 'text-muted hover:text-ink'
          }`}
        >
          Scan &amp; Broadcast
        </button>
        <button
          type="button"
          onClick={() => setTab('sign')}
          className={`h-9 cursor-pointer rounded-full text-xs font-semibold transition-all ${
            tab === 'sign' ? 'bg-navy-900 text-white shadow-tile' : 'text-muted hover:text-ink'
          }`}
        >
          Sign Offline QR
        </button>
      </div>

      {tab === 'broadcast' ? (
        <div className="mt-4 space-y-4">
          <QrScannerBox
            onDecoded={(payload) => {
              setRawPayload(payload)
              setBroadcastResult(null)
            }}
            hint="Scan a peer's skulplug-relay QR code to inspect and broadcast to Solana Devnet"
          />

          <div>
            <label htmlFor="relay-payload-input" className="mb-1.5 block text-xs font-semibold text-body">
              Or paste <code className="font-mono">skulplug-relay:...</code> payload
            </label>
            <textarea
              id="relay-payload-input"
              rows={2}
              value={rawPayload}
              onChange={(e) => {
                setRawPayload(e.target.value)
                setBroadcastResult(null)
              }}
              placeholder="skulplug-relay:AQAAA..."
              className="w-full resize-none rounded-xl border border-border-strong bg-white px-3 py-2 font-mono text-xs text-ink placeholder:text-muted/70 focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
            />
          </div>

          {rawPayload.trim() && (
            decoded ? (
              <div className="rounded-2xl border border-border bg-surface p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-ink">Decoded Solana Transaction</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      decoded.hasSignature
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-plug-50 text-plug-700'
                    }`}
                  >
                    {decoded.hasSignature ? 'Signed ✓' : 'Unsigned'}
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-[11px] text-muted">From</p>
                    <p className="font-mono font-semibold text-ink">{shortenAddress(decoded.from, 6)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted">To</p>
                    <p className="font-mono font-semibold text-ink">{shortenAddress(decoded.to, 6)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted">Amount</p>
                    <p className="font-display text-sm font-bold text-plug-600">
                      {formatSolWithUnit(decoded.amountSol)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted">Blockhash</p>
                    <p className="font-mono text-ink">{shortenAddress(decoded.recentBlockhash, 5)}</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="rounded-xl bg-plug-50 px-3 py-2 text-xs font-medium text-plug-700">
                Invalid relay payload. Scan a SkulPlug offline-signed QR or paste valid base64.
              </p>
            )
          )}

          {broadcastResult && (
            <div
              role="status"
              className={`rounded-2xl border p-3.5 text-xs ${
                broadcastResult.ok
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-plug-200 bg-plug-50 text-plug-800'
              }`}
            >
              <p className="font-medium">{broadcastResult.message}</p>
              {broadcastResult.explorerUrl && (
                <a
                  href={broadcastResult.explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 font-semibold text-emerald-700 underline underline-offset-2"
                >
                  View on Solana Explorer
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          )}

          {!isOnline && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              <WifiOff className="h-3.5 w-3.5 shrink-0" />
              <span>Your device is offline. An online device is needed to broadcast to Devnet.</span>
            </div>
          )}

          <button
            type="button"
            disabled={!decoded || !decoded.hasSignature || broadcasting || !isOnline}
            onClick={() => void handleBroadcast()}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-plug-600 px-5 text-sm font-semibold text-white shadow-button transition-colors hover:bg-plug-700 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {broadcasting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Broadcasting to Solana Devnet...
              </>
            ) : (
              <>
                <Radio className="h-4 w-4" />
                Broadcast to Solana Devnet
              </>
            )}
          </button>
        </div>
      ) : generatedQr ? (
        <div className="mt-5 space-y-4">
          <div className="flex flex-col items-center rounded-2xl border border-border bg-surface p-5 text-center">
            <QrCodeImage value={generatedQr} size={210} alt="Signed offline relay QR" />
            <p className="mt-3 text-xs font-semibold text-ink">
              Signed &amp; queued! Scan with any online relayer.
            </p>
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => void handleCopySigned()}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-body hover:bg-surface"
            >
              {copiedSigned ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Payload
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setGeneratedQr(null)
                setSignRecipient('')
                setSignAmount('')
                setSignMemo('')
              }}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full bg-navy-900 px-4 text-xs font-semibold text-white hover:bg-navy-800"
            >
              Sign Another
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSignOffline(e)} className="mt-4 space-y-3.5">
          <div>
            <label htmlFor="relay-sign-to" className="mb-1.5 block text-xs font-semibold text-body">
              Recipient Solana Address
            </label>
            <input
              id="relay-sign-to"
              type="text"
              required
              value={signRecipient}
              onChange={(e) => {
                setSignRecipient(e.target.value)
                if (signError) setSignError('')
              }}
              placeholder="Paste Base58 Solana Devnet address..."
              className="h-11 w-full rounded-xl border border-border-strong bg-white px-3.5 font-mono text-xs text-ink placeholder:font-sans placeholder:text-sm placeholder:text-muted/70 focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="relay-sign-amt" className="mb-1.5 block text-xs font-semibold text-body">
                Amount (SOL)
              </label>
              <input
                id="relay-sign-amt"
                type="number"
                inputMode="decimal"
                step="0.001"
                min="0.0001"
                required
                value={signAmount}
                onChange={(e) => {
                  setSignAmount(e.target.value)
                  if (signError) setSignError('')
                }}
                placeholder="e.g., 0.05"
                className="h-11 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink placeholder:text-muted/70 focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
              />
            </div>

            <div>
              <label htmlFor="relay-sign-memo" className="mb-1.5 block text-xs font-semibold text-body">
                Memo (optional)
              </label>
              <input
                id="relay-sign-memo"
                type="text"
                value={signMemo}
                onChange={(e) => setSignMemo(e.target.value)}
                placeholder="e.g., Shuttle fare"
                className="h-11 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink placeholder:text-muted/70 focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
              />
            </div>
          </div>

          {signError && (
            <p role="alert" className="rounded-xl bg-plug-50 px-3 py-2 text-xs font-medium text-plug-700">
              {signError}
            </p>
          )}

          <button
            type="submit"
            disabled={signing || !wallet.connected}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-navy-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {signing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing Transaction...
              </>
            ) : (
              <>
                <QrCode className="h-4 w-4 text-plug-on-dark" />
                Generate Signed Offline QR
              </>
            )}
          </button>
        </form>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* 5. ListingDetailModal                                                      */
/* -------------------------------------------------------------------------- */

export function ListingDetailModal({
  listing,
  onClose,
}: {
  listing: Listing | null
  onClose: () => void
}) {
  useEscapeClose(Boolean(listing), onClose)
  if (!listing) return null

  return (
    <ModalBackdrop labelledBy="listing-detail-title" onClose={onClose}>
      <ListingDetailContent listing={listing} onClose={onClose} />
    </ModalBackdrop>
  )
}

function ListingDetailContent({ listing, onClose }: { listing: Listing; onClose: () => void }) {
  const { buyListingWithEscrow, deleteListing } = useDashboard()
  const [busy, setBusy] = useState(false)

  const style = CATEGORY_STYLES[listing.category]

  const handleBuy = async () => {
    if (busy) return
    setBusy(true)
    const ok = await buyListingWithEscrow(listing)
    setBusy(false)
    if (ok) onClose()
  }

  const handleDelete = async () => {
    if (busy) return
    setBusy(true)
    await deleteListing(listing.id)
    setBusy(false)
    onClose()
  }

  return (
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
              <span className="text-xs text-muted">{formatRelativeDate(listing.createdAt)}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label="Close modal"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/80 text-body transition-colors hover:bg-white hover:text-ink disabled:opacity-50"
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
              {formatSolWithUnit(listing.priceSol)}
            </p>
            <p className="text-xs font-medium text-muted">Solana Devnet</p>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl bg-white px-3 py-2 shadow-tile">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
              {getInitials(listing.sellerName)}
            </div>
            <div>
              <p className="text-xs font-bold text-ink">{listing.sellerHandle}</p>
              <p className="font-mono text-[11px] text-muted">
                {listing.sellerWallet ? shortenAddress(listing.sellerWallet, 5) : 'No wallet linked'}
              </p>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mt-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Details</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-body">
            {listing.description || 'No description provided by seller.'}
          </p>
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
            disabled={busy}
            className="h-10 cursor-pointer rounded-full border border-border-strong bg-white px-5 text-sm font-semibold text-body transition-colors hover:bg-surface disabled:opacity-50"
          >
            Close
          </button>

          {listing.isMine ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleDelete()}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-plug-200 bg-plug-50 px-5 text-sm font-semibold text-plug-700 transition-colors hover:bg-plug-100 disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              Delete Listing
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleBuy()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-plug-600 px-5 text-sm font-semibold text-white shadow-button transition-colors hover:bg-plug-700 disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              Buy with Escrow
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
