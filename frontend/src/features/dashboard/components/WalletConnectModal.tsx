import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react'
import { useWallet } from '@/lib/wallet'
import { useDashboard } from '../store'
import { explorerAddressUrl, formatSol, shortenAddress } from '../utils'

interface WalletConnectModalProps {
  open: boolean
  onClose: () => void
}

export function WalletConnectModal({ open, onClose }: WalletConnectModalProps) {
  const wallet = useWallet()
  const { pushToast } = useDashboard()
  const [copied, setCopied] = useState(false)
  const [connectingTarget, setConnectingTarget] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  const handleCopyAddress = async () => {
    if (!wallet.address) return
    try {
      await navigator.clipboard.writeText(wallet.address)
      setCopied(true)
      pushToast('Address copied', shortenAddress(wallet.address, 6), 'info')
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      pushToast('Copy failed', 'Could not access clipboard.', 'error')
    }
  }

  const handleConnectStandard = async (name: string) => {
    setConnectingTarget(name)
    const ok = await wallet.connectStandardWallet(name)
    setConnectingTarget(null)
    if (ok) {
      pushToast('Wallet connected', `${name} connected on Solana Devnet.`, 'success')
      onClose()
    }
  }

  const handleConnectLocal = async () => {
    setConnectingTarget('local-devnet')
    const ok = await wallet.connectLocalDevnetWallet()
    setConnectingTarget(null)
    if (ok) {
      pushToast(
        'Campus Devnet Wallet ready',
        'Persistent Solana Devnet keypair connected.',
        'success',
      )
      onClose()
    }
  }

  const handleDisconnect = async () => {
    await wallet.disconnect()
    pushToast('Wallet disconnected', 'Your Solana wallet session has been cleared.', 'info')
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
    >
      <div className="max-h-[90vh] w-full max-w-[500px] overflow-y-auto rounded-[22px] bg-white p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-plug-50 text-plug-600">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="wallet-modal-title"
                className="font-display text-[20px] font-bold tracking-tight text-ink"
              >
                Connect Solana Wallet
              </h2>
              <p className="text-xs text-muted">Solana Devnet • Persistent session</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plug-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Error banner */}
        {wallet.error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-2xl border border-plug-200 bg-plug-50 p-3.5 text-xs text-plug-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-plug-600" />
            <p className="flex-1 leading-relaxed">{wallet.error}</p>
            <button
              type="button"
              onClick={wallet.clearError}
              aria-label="Dismiss error"
              className="rounded-md p-0.5 text-plug-700 hover:bg-plug-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Currently connected banner */}
        {wallet.connected && (
          <div className="mt-4 rounded-2xl border border-navy-800/15 bg-navy-900 p-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-success-on-dark" />
                <span className="text-xs font-semibold text-white/95">
                  {wallet.walletName || 'Connected Wallet'}
                </span>
              </div>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/80">
                {wallet.mode === 'local-devnet' ? 'Built-in Devnet' : 'Wallet Standard'}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-white/8 px-3 py-2">
              <code
                title={wallet.address}
                className="font-mono text-xs text-white/90"
              >
                {shortenAddress(wallet.address, 8)}
              </code>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => void handleCopyAddress()}
                  className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-white/85 transition-colors hover:bg-white/15"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-success-on-dark" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
                <a
                  href={explorerAddressUrl(wallet.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-plug-on-dark transition-colors hover:bg-white/15"
                >
                  Explorer
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-white/60">Live Devnet Balance</p>
                <p className="font-display text-lg font-bold text-white">
                  {formatSol(wallet.solBalance)} SOL
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={wallet.refreshing}
                  onClick={() => void wallet.refreshBalance()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/20 disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${wallet.refreshing ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={() => void handleDisconnect()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/12 px-3 text-xs font-semibold text-plug-on-dark transition-colors hover:bg-plug-600 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Disconnect
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Section 1: Browser Solana Wallets */}
        <div className="mt-5">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
              Browser Solana Wallets (Wallet Standard)
            </h3>
            <span className="text-[11px] font-medium text-muted">
              {wallet.detectedWallets.length} detected
            </span>
          </div>

          {wallet.detectedWallets.length > 0 ? (
            <div className="space-y-2">
              {wallet.detectedWallets.map((detected) => {
                const isActive =
                  wallet.connected &&
                  wallet.mode === 'standard' &&
                  wallet.walletName === detected.name
                const isBusy = wallet.connecting && connectingTarget === detected.name

                return (
                  <div
                    key={detected.name}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition-colors ${
                      isActive
                        ? 'border-plug-200 bg-plug-50/60'
                        : 'border-border bg-white hover:border-border-strong'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {detected.icon ? (
                        <img
                          src={detected.icon}
                          alt={`${detected.name} icon`}
                          className="h-9 w-9 rounded-xl object-contain"
                        />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-body">
                          <Wallet className="h-4 w-4" />
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold text-ink">{detected.name}</p>
                        <p className="text-xs text-muted">Browser extension</p>
                      </div>
                    </div>

                    {isActive ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success-bg px-3 py-1 text-xs font-semibold text-success">
                        <Check className="h-3.5 w-3.5" />
                        Connected
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={wallet.connecting}
                        onClick={() => void handleConnectStandard(detected.name)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
                      >
                        {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        Connect
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border-strong bg-surface p-4 text-xs leading-relaxed text-muted">
              No Solana browser extension detected — install Phantom, Solflare, or Backpack, or
              use the instant Campus Devnet Wallet below.
            </div>
          )}
        </div>

        {/* Section 2: SkulPlug Campus Devnet Wallet */}
        <div className="mt-5">
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">
            SkulPlug Campus Devnet Wallet (Built-in)
          </h3>

          <div className="rounded-2xl border border-plug-200 bg-plug-50/55 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-plug-600 text-white shadow-button">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-ink">Instant Campus Devnet Keypair</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    Creates or restores a real Solana Devnet keypair stored in your browser so you
                    can test airdrops, transfers, and Explorer links immediately.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-3.5 flex items-center justify-end">
              {wallet.connected && wallet.mode === 'local-devnet' ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success-bg px-3.5 py-1.5 text-xs font-semibold text-success">
                  <Check className="h-3.5 w-3.5" />
                  Active Session
                </span>
              ) : (
                <button
                  type="button"
                  disabled={wallet.connecting}
                  onClick={() => void handleConnectLocal()}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-plug-600 px-5 text-sm font-semibold text-white shadow-button transition-colors hover:bg-plug-700 disabled:opacity-60"
                >
                  {wallet.connecting && connectingTarget === 'local-devnet' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Wallet className="h-4 w-4" />
                  )}
                  Use Campus Devnet Wallet
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Persistence note */}
        <div className="mt-5 flex items-center gap-2 rounded-xl bg-surface px-3.5 py-2.5 text-xs text-muted">
          <ShieldCheck className="h-4 w-4 shrink-0 text-success" />
          <span>Your wallet session stays connected across page refreshes until you disconnect.</span>
        </div>
      </div>
    </div>
  )
}
