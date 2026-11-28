import {
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Send,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { motion } from 'motion/react'
import { SkulPlugMark } from '@/components/layout/SkulPlugMark'
import { defaultMotionTransition } from '@/lib/motion'
import { useWallet } from '@/lib/wallet'
import { useDashboard } from '../store'
import { explorerAddressUrl, formatSol, shortenAddress } from '../utils'

interface WalletHeroCardProps {
  onOpenWalletModal: () => void
  onOpenFund: () => void
  onOpenSend: () => void
  onOpenReceive: () => void
  onOpenRelay: () => void
}

export function WalletHeroCard({
  onOpenWalletModal,
  onOpenFund,
  onOpenSend,
  onOpenReceive,
  onOpenRelay,
}: WalletHeroCardProps) {
  const wallet = useWallet()
  const { isOnline } = useDashboard()

  const formattedUpdatedTime = wallet.lastUpdated
    ? new Date(wallet.lastUpdated).toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      })
    : 'Syncing…'

  return (
    <section
      aria-label="Campus wallet overview"
      className="skulplug-hero-surface rounded-[24px] p-6 sm:p-7 text-white relative overflow-hidden shadow-panel"
    >
      {/* Subtle decorative tilted coral card over lavender card when disconnected */}
      {!wallet.connected && (
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none select-none absolute right-6 lg:right-8 top-1/2 -translate-y-1/2 w-[198px] lg:w-[216px] h-[132px] lg:h-[140px]"
        >
          {/* Back lavender card */}
          <div className="absolute inset-0 rounded-2xl bg-[#829de3] shadow-lg rotate-[13deg] translate-x-2 -translate-y-2.5 border border-white/20" />

          {/* Front coral card */}
          <div
            className="relative w-full h-full rounded-2xl p-4 flex flex-col justify-between text-[#4b1f12] shadow-xl rotate-[6deg] border border-white/30 overflow-hidden"
            style={{
              backgroundColor: '#ff9e76',
              backgroundImage:
                'repeating-radial-gradient(circle at 108% 115%, transparent 0 13px, rgba(255,255,255,0.28) 14px 15px)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="size-9 rounded-lg bg-white/75 flex items-center justify-center shadow-2xs">
                <SkulPlugMark className="size-6" />
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#4b1f12]/70">
                Devnet
              </span>
            </div>

            <div>
              <p className="font-display text-lg font-extrabold leading-tight tracking-[-0.02em] text-[#4b1f12]">
                SkulPlug
              </p>
              <p className="text-[11px] font-semibold text-[#4b1f12]/75">Campus wallet</p>
            </div>
          </div>
        </div>
      )}

      {!wallet.connected ? (
        <div className="relative z-10 max-w-full md:max-w-[64%] flex flex-col items-start">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-white/85">
            <Wallet size={16} className="text-plug-on-dark shrink-0" />
            <span>Devnet balance</span>
          </div>

          <h1 className="mt-3 font-display text-3xl sm:text-[36px] font-bold tracking-[-0.03em] leading-[1.12] text-white">
            Connect your wallet
          </h1>

          <p className="mt-2.5 text-sm text-white/78 leading-relaxed max-w-[460px]">
            Connect Phantom, Solflare, or Backpack on Solana Devnet to see real balances, sign
            offline relay QRs, and fund campus escrows.
          </p>

          <button
            type="button"
            onClick={onOpenWalletModal}
            className="mt-5 bg-white text-[#0e2560] hover:bg-[#ffe2d8] rounded-full h-11 px-5 text-sm font-semibold inline-flex items-center gap-2 shadow-float transition-colors cursor-pointer"
          >
            <span>Connect wallet</span>
            <ArrowUpRight className="size-4" strokeWidth={2.3} />
          </button>
        </div>
      ) : (
        <div className="relative z-10 flex flex-col">
          {/* Top bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] font-semibold tracking-[0.12em] text-white/70 uppercase">
              YOUR ASSETS
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={explorerAddressUrl(wallet.address)}
                target="_blank"
                rel="noreferrer"
                title={`View ${wallet.address} on Solana Explorer`}
                className="font-mono text-xs font-medium text-white/95 bg-white/10 hover:bg-white/18 border border-white/15 px-3 py-1 rounded-full inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{shortenAddress(wallet.address, 4)}</span>
                <ArrowUpRight className="size-3 text-white/75" />
              </a>

              <button
                type="button"
                onClick={onOpenWalletModal}
                className="text-[10px] font-semibold tracking-[0.08em] uppercase text-white/80 hover:text-white bg-white/[0.07] hover:bg-white/14 border border-white/12 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
              >
                SKULPLUG WALLET / SOLANA DEVNET
              </button>

              <button
                type="button"
                onClick={() => void wallet.refreshBalance()}
                disabled={wallet.refreshing}
                aria-label="Refresh Solana Devnet balance"
                title="Refresh Devnet balance"
                className="size-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white/90 inline-flex items-center justify-center transition-colors disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`size-3.5 ${wallet.refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Two side-by-side glass asset cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            {/* SOL Devnet card */}
            <div className="rounded-2xl border border-white/12 bg-white/[0.05] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/12 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white/90">
                  <span className="size-1.5 rounded-full bg-plug-on-dark" aria-hidden="true" />
                  SOL
                </span>
                <span className="text-[11px] font-medium text-white/55">Solana Devnet</span>
              </div>

              <div className="mt-3 flex items-baseline gap-2 flex-wrap">
                <span className="font-display text-3xl sm:text-[34px] font-bold tracking-[-0.03em] leading-none tabular-nums text-white">
                  {formatSol(wallet.solBalance)}
                </span>
                <span className="text-sm font-semibold text-white/70">SOL</span>
              </div>
            </div>

            {/* USDC-DEV Devnet card */}
            <div className="rounded-2xl border border-white/12 bg-white/[0.05] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/12 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white/90">
                  <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  USDC-DEV
                </span>
                <span className="text-[11px] font-medium text-white/55">Devnet SPL</span>
              </div>

              <div className="mt-3 flex items-baseline gap-2 flex-wrap">
                <span className="font-display text-3xl sm:text-[34px] font-bold tracking-[-0.03em] leading-none tabular-nums text-white">
                  {formatSol(wallet.usdcBalance, 2)}
                </span>
                <span className="text-sm font-semibold text-white/70">USDC-DEV</span>
              </div>
            </div>
          </div>

          {/* Last updated status pill */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.07] px-3 py-1.5 text-xs text-white/90 mt-4">
              <span
                aria-hidden="true"
                className={`size-2 rounded-full shrink-0 ${
                  isOnline ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <span>
                Last updated {formattedUpdatedTime}
                {!isOnline ? ' (Offline cache)' : ''}
              </span>
            </span>
          </div>

          {/* 4 clean big action buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={defaultMotionTransition}
              onClick={onOpenFund}
              className="bg-plug-600 hover:bg-plug-500 text-white rounded-2xl py-4 flex flex-col items-center gap-2 font-semibold text-sm shadow-button transition-colors cursor-pointer"
            >
              <Sparkles className="size-5" strokeWidth={2.1} />
              <span>Fund</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={defaultMotionTransition}
              onClick={onOpenSend}
              className="bg-white hover:bg-[#fff6f2] text-ink rounded-2xl py-4 flex flex-col items-center gap-2 font-semibold text-sm shadow-sm transition-colors cursor-pointer"
            >
              <Send className="size-5 text-plug-600" strokeWidth={2.1} />
              <span>Send</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={defaultMotionTransition}
              onClick={onOpenReceive}
              className="bg-white hover:bg-[#fff6f2] text-ink rounded-2xl py-4 flex flex-col items-center gap-2 font-semibold text-sm shadow-sm transition-colors cursor-pointer"
            >
              <ArrowDownLeft className="size-5 text-plug-600" strokeWidth={2.1} />
              <span>Receive</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={defaultMotionTransition}
              onClick={onOpenRelay}
              className="bg-white hover:bg-[#fff6f2] text-ink rounded-2xl py-4 flex flex-col items-center gap-2 font-semibold text-sm shadow-sm transition-colors cursor-pointer"
            >
              <RefreshCw className="size-5 text-plug-600" strokeWidth={2.1} />
              <span>Relay</span>
            </motion.button>
          </div>
        </div>
      )}
    </section>
  )
}
