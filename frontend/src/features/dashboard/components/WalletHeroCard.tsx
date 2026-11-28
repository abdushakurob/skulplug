import {
  ArrowDownLeft,
  ArrowUpRight,
  Plug,
  QrCode,
  RefreshCw,
  Split,
  Wallet,
  WifiOff,
} from 'lucide-react'
import { useWallet } from '@/lib/wallet'
import { useDashboard } from '../store'
import {
  explorerAddressUrl,
  formatNgnFromUsdc,
  formatSol,
  formatUsdc,
  shortenAddress,
} from '../utils'

interface WalletHeroCardProps {
  onOpenWalletModal: () => void
  onOpenSend: () => void
  onOpenScanQr: () => void
  onOpenRequest: () => void
  onOpenSplit: () => void
}

export function WalletHeroCard({
  onOpenWalletModal,
  onOpenSend,
  onOpenScanQr,
  onOpenRequest,
  onOpenSplit,
}: WalletHeroCardProps) {
  const wallet = useWallet()
  const { usdcBalance, offlineReserveUsdc } = useDashboard()

  const quickActions = [
    { label: 'Send', icon: ArrowUpRight, onClick: onOpenSend },
    { label: 'Scan QR', icon: QrCode, onClick: onOpenScanQr },
    { label: 'Request', icon: ArrowDownLeft, onClick: onOpenRequest },
    { label: 'Split Bill', icon: Split, onClick: onOpenSplit },
  ]

  return (
    <section
      aria-label="Campus wallet overview"
      className="relative overflow-hidden rounded-[22px] text-white p-6 sm:p-7 shadow-panel"
      style={{
        background:
          'radial-gradient(62% 78% at 96% 8%, rgba(242, 90, 46, 0.28) 0%, rgba(242, 90, 46, 0) 68%), linear-gradient(125deg, #071945 0%, #0e2560 55%, #193678 100%)',
      }}
    >
      {/* Subtle decorative ambient sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-[#3b66c4]/20 blur-3xl"
      />

      {/* Right-side signature tilted SkulPlug Campus Wallet visual card */}
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none select-none absolute right-5 lg:right-7 top-1/2 -translate-y-1/2 w-[198px] lg:w-[218px] h-[132px] lg:h-[142px]"
      >
        {/* Back lavender/periwinkle tilted card */}
        <div
          className="absolute inset-0 rounded-2xl bg-[#829de3] shadow-lg rotate-[14deg] translate-x-2 -translate-y-2.5 border border-white/20"
        />

        {/* Front coral/peach card with concentric wave arcs */}
        <div
          className="relative w-full h-full rounded-2xl p-4 flex flex-col justify-between text-[#4b1f12] shadow-xl rotate-[6deg] border border-white/30 overflow-hidden"
          style={{
            backgroundColor: '#ff9e76',
            backgroundImage:
              'repeating-radial-gradient(circle at 108% 115%, transparent 0 13px, rgba(255,255,255,0.28) 14px 15px)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <span className="size-8 rounded-lg bg-[#4b1f12]/12 flex items-center justify-center text-[#4b1f12]">
              <Plug className="size-4" strokeWidth={2.4} />
            </span>

            {wallet.connected ? (
              <span className="font-mono text-[10px] font-semibold bg-[#4b1f12]/12 text-[#4b1f12] px-2 py-0.5 rounded-full">
                {shortenAddress(wallet.address, 4)}
              </span>
            ) : (
              <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#4b1f12]/70">
                Devnet
              </span>
            )}
          </div>

          <div>
            <p className="font-display text-lg font-extrabold leading-tight tracking-[-0.02em] text-[#4b1f12]">
              SkulPlug
            </p>
            <p className="text-[11px] font-semibold text-[#4b1f12]/75">Campus wallet</p>
          </div>
        </div>
      </div>

      {/* Left content area */}
      <div className="relative z-10 max-w-full md:max-w-[66%]">
        {!wallet.connected ? (
          <div className="flex flex-col items-start">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80">
                <Wallet className="size-[15px] text-plug-on-dark" />
                <span>Devnet balance</span>
              </span>
              <span className="bg-white/10 border border-white/15 text-white/90 text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                Solana Devnet
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl sm:text-[36px] font-bold tracking-[-0.03em] leading-[1.12] text-white">
              Connect your wallet
            </h1>

            <p className="mt-2.5 text-sm text-white/78 leading-relaxed max-w-[440px]">
              See your balance and transactions on Solana devnet, fund campus escrows, and settle
              offline QR payments.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenWalletModal}
                className="bg-white text-[#0e2560] hover:bg-[#ffe2d8] rounded-full h-11 px-5 text-sm font-semibold inline-flex items-center gap-2 shadow-float transition-colors cursor-pointer"
              >
                <span>Connect wallet</span>
                <ArrowUpRight className="size-4" strokeWidth={2.3} />
              </button>

              <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-white/85 text-xs px-3 py-1.5 rounded-full">
                <WifiOff className="size-3.5 text-amber-300" />
                <span>Offline Reserve: {formatUsdc(offlineReserveUsdc)}</span>
              </span>
            </div>

            <p className="mt-3.5 text-xs text-white/60">
              Send, Scan QR, Request &amp; Split Bill unlock instantly once you connect Phantom,
              Solflare, or a 1-click Campus Devnet wallet.
            </p>
          </div>
        ) : (
          <div className="flex flex-col">
            {/* Top row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold tracking-[0.1em] text-white/70 uppercase">
                  AVAILABLE BALANCE
                </span>
                <span className="bg-white/10 text-white/90 text-xs font-medium px-2.5 py-0.5 rounded-full">
                  Solana Devnet
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-xs font-medium text-white/90 px-3 py-1 rounded-full">
                <WifiOff className="size-3.5 text-amber-300" />
                <span>Offline Reserve: {formatUsdc(offlineReserveUsdc)}</span>
              </span>
            </div>

            {/* Primary balance */}
            <div className="mt-3 flex items-baseline flex-wrap">
              <span className="font-display text-4xl sm:text-[42px] font-bold tracking-[-0.03em] leading-none tabular-nums">
                {usdcBalance.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="text-lg font-medium text-white/80 ml-2">USDC</span>
            </div>

            {/* Subtitle & wallet controls */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs sm:text-[13px] text-white/75">
              <span>
                ≈ {formatNgnFromUsdc(usdcBalance)} • {formatSol(wallet.solBalance)} SOL
              </span>

              <span aria-hidden="true" className="text-white/30">
                |
              </span>

              <a
                href={explorerAddressUrl(wallet.address)}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-xs text-white/90 hover:text-[#ffe2d8] underline decoration-white/30 underline-offset-2 inline-flex items-center gap-1 transition-colors"
              >
                <span>{shortenAddress(wallet.address, 4)}</span>
                <ArrowUpRight className="size-3" />
              </a>

              <button
                type="button"
                onClick={() => void wallet.refreshBalance()}
                disabled={wallet.refreshing}
                aria-label="Refresh Devnet balance"
                title="Refresh Devnet balance"
                className="size-6 rounded-full bg-white/10 hover:bg-white/20 text-white/90 inline-flex items-center justify-center transition-colors disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw
                  className={`size-3 ${wallet.refreshing ? 'animate-spin' : ''}`}
                />
              </button>

              <button
                type="button"
                onClick={onOpenWalletModal}
                className="text-xs font-semibold text-[#ffe2d8] hover:text-white underline underline-offset-2 cursor-pointer"
              >
                Switch / Manage
              </button>
            </div>

            {/* 4 circular vermilion quick action buttons */}
            <div className="mt-6 flex items-center gap-4 sm:gap-6 flex-wrap">
              {quickActions.map((action) => {
                const Icon = action.icon
                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={action.onClick}
                    className="group flex flex-col items-center focus:outline-none cursor-pointer"
                  >
                    <span className="size-11 rounded-full bg-plug-600 group-hover:bg-plug-500 text-white flex items-center justify-center shadow-lg transition-transform group-hover:-translate-y-0.5 group-focus-visible:ring-2 group-focus-visible:ring-white">
                      <Icon className="size-[19px]" strokeWidth={2.2} />
                    </span>
                    <span className="text-xs font-medium text-white/85 group-hover:text-white mt-1.5 transition-colors">
                      {action.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
