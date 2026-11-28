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
  Wallet,
  X,
} from 'lucide-react'
import { useWallet } from '@/lib/wallet'
import { useDashboard } from '../store'
import { explorerAddressUrl, formatRelativeDate, formatSol, shortenAddress } from '../utils'

const WALLET_INSTALL_LINKS = [
  { name: 'Phantom', url: 'https://phantom.app', desc: 'Popular Solana browser & mobile wallet' },
  { name: 'Solflare', url: 'https://solflare.com', desc: 'Full-featured Solana Web3 wallet' },
  { name: 'Backpack', url: 'https://backpack.app', desc: 'xNFT & multi-chain Solana wallet' },
]

export function WalletConnectModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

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
      <WalletConnectContent onClose={onClose} />
    </div>
  )
}

function WalletConnectContent({ onClose }: { onClose: () => void }) {
  const wallet = useWallet()
  const { pushToast } = useDashboard()
  const [copied, setCopied] = useState(false)
  const [connectingTarget, setConnectingTarget] = useState<string | null>(null)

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

  const handleConnect = async (name: string) => {
    setConnectingTarget(name)
    const ok = await wallet.connectWallet(name)
    setConnectingTarget(null)
    if (ok) {
      pushToast('Wallet connected', `${name} connected on Solana Devnet.`, 'success')
      onClose()
    }
  }

  const handleDisconnect = async () => {
    await wallet.disconnect()
    pushToast('Wallet disconnected', 'Your Solana wallet session has been cleared.', 'info')
  }

  return (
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
              Solana Wallet
            </h2>
            <p className="text-xs text-muted">Solana Devnet • Wallet Standard</p>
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
            className="cursor-pointer rounded-md p-0.5 text-plug-700 hover:bg-plug-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Connected wallet summary */}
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
              Solana Devnet
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-white/8 px-3 py-2">
            <code title={wallet.address} className="font-mono text-xs text-white/90">
              {shortenAddress(wallet.address, 8)}
            </code>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => void handleCopyAddress()}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-white/85 transition-colors hover:bg-white/15"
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

          <div className="mt-3.5 grid grid-cols-2 gap-2.5 rounded-xl bg-white/6 p-3">
            <div>
              <p className="text-[11px] text-white/60">SOL Balance</p>
              <p className="font-display text-base font-bold text-white">
                {formatSol(wallet.solBalance)} SOL
              </p>
            </div>
            <div>
              <p className="text-[11px] text-white/60">USDC-DEV Balance</p>
              <p className="font-display text-base font-bold text-white">
                {(wallet.usdcBalance ?? 0).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{' '}
                USDC-DEV
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-white/65">
              Last updated:{' '}
              <span className="font-medium text-white/90">
                {wallet.lastUpdated
                  ? `${formatRelativeDate(wallet.lastUpdated)} (${new Date(
                      wallet.lastUpdated,
                    ).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`
                  : 'Syncing...'}
              </span>
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={wallet.refreshing}
                onClick={() => void wallet.refreshBalance()}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/20 disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${wallet.refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                type="button"
                onClick={() => void handleDisconnect()}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-white/12 px-3 text-xs font-semibold text-plug-on-dark transition-colors hover:bg-plug-600 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Disconnect
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detected Wallet Standard extensions */}
      <div className="mt-5">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
            Detected Solana Wallets
          </h3>
          <span className="text-[11px] font-medium text-muted">
            {wallet.detectedWallets.length} detected
          </span>
        </div>

        {wallet.detectedWallets.length > 0 ? (
          <div className="space-y-2">
            {wallet.detectedWallets.map((w) => {
              const isActive = wallet.connected && wallet.walletName === w.name
              const isBusy = wallet.connecting && connectingTarget === w.name

              return (
                <div
                  key={w.name}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition-colors ${
                    isActive
                      ? 'border-plug-200 bg-plug-50/60'
                      : 'border-border bg-white hover:border-border-strong'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {w.icon ? (
                      <img
                        src={w.icon}
                        alt={`${w.name} icon`}
                        className="h-9 w-9 rounded-xl object-contain"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-body">
                        <Wallet className="h-4 w-4" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-ink">{w.name}</p>
                      <p className="text-xs text-muted">Solana Wallet Standard</p>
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
                      onClick={() => void handleConnect(w.name)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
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
          <div className="rounded-2xl border border-dashed border-border-strong bg-surface p-4">
            <p className="text-xs font-semibold text-ink">No Solana wallet extension detected</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Install a Wallet Standard browser extension below, then refresh this page to connect
              your Solana Devnet wallet.
            </p>
            <div className="mt-3 space-y-2">
              {WALLET_INSTALL_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-border bg-white px-3.5 py-2.5 transition-colors hover:border-plug-200 hover:bg-plug-50/40"
                >
                  <div>
                    <p className="text-xs font-bold text-ink">{item.name}</p>
                    <p className="text-[11px] text-muted">{item.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-plug-600">
                    Install
                    <ExternalLink className="h-3.5 w-3.5" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Persistence note */}
      <div className="mt-5 flex items-center gap-2 rounded-xl bg-surface px-3.5 py-2.5 text-xs text-muted">
        <ShieldCheck className="h-4 w-4 shrink-0 text-success" />
        <span>Your Solana wallet stays connected across page refreshes until you disconnect.</span>
      </div>
    </div>
  )
}
