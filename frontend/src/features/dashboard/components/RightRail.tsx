import { useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Copy,
  Info,
  Layers,
  Link2,
  Loader2,
  ShieldCheck,
  Split,
  Store,
  WifiOff,
} from 'lucide-react'
import { commerceProgramId } from '@/lib/solana'
import { useWallet } from '@/lib/wallet'
import { useDashboard } from '../store'
import type { ActivityItem } from '../types'
import { explorerAddressUrl, explorerTxUrl, formatUsdc, shortenAddress } from '../utils'

interface RightRailProps {
  onOpenWalletModal: () => void
}

function getActivityVisual(item: ActivityItem) {
  switch (item.type) {
    case 'received':
      return {
        bg: 'bg-emerald-50 text-emerald-600',
        Icon: ArrowDownLeft,
      }
    case 'split':
      return {
        bg: item.amountUsdc >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-[#fff2ec] text-plug-600',
        Icon: Split,
      }
    case 'business':
      return {
        bg: 'bg-emerald-50 text-emerald-600',
        Icon: Store,
      }
    case 'escrow':
      return {
        bg: 'bg-[#fff2ec] text-plug-600',
        Icon: ShieldCheck,
      }
    case 'offline':
      return {
        bg: 'bg-amber-50 text-amber-600',
        Icon: WifiOff,
      }
    case 'onchain':
      return {
        bg: 'bg-indigo-50 text-indigo-600',
        Icon: Link2,
      }
    case 'sent':
    default:
      return {
        bg: 'bg-rose-50 text-rose-600',
        Icon: ArrowUpRight,
      }
  }
}

export function RightRail({ onOpenWalletModal }: RightRailProps) {
  const {
    offlineQueue,
    pendingOfflineCount,
    isOfflineSimulated,
    settleAllOffline,
    activities,
    setActiveTab,
    pushToast,
  } = useDashboard()
  const wallet = useWallet()

  const [copiedAddress, setCopiedAddress] = useState(false)
  const [airdropping, setAirdropping] = useState(false)

  const queuedItems = offlineQueue.filter((q) => q.status === 'queued').slice(0, 3)
  const recentActivities = activities.slice(0, 5)
  const recentOnChainTxs = wallet.signatures.slice(0, 2)

  const handleCopyWallet = async () => {
    if (!wallet.address) return
    try {
      await navigator.clipboard.writeText(wallet.address)
      setCopiedAddress(true)
      pushToast('Wallet address copied', shortenAddress(wallet.address, 6), 'info')
      window.setTimeout(() => setCopiedAddress(false), 1800)
    } catch {
      pushToast('Copy failed', 'Select and copy the address from the wallet modal.', 'error')
    }
  }

  const handleRequestAirdrop = async () => {
    if (airdropping) return
    setAirdropping(true)
    try {
      const res = await wallet.requestDevnetAirdrop(1)
      pushToast(
        res.ok ? 'Devnet airdrop received!' : 'Airdrop unavailable',
        res.message,
        res.ok ? 'success' : 'error',
      )
    } finally {
      setAirdropping(false)
    }
  }

  return (
    <aside className="flex flex-col gap-5">
      {/* 1. Offline Pay Queue (Dark Navy Card) */}
      <section className="rounded-[22px] bg-[#0b1936] text-white p-5 border border-white/5 shadow-float">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <WifiOff className="size-4 text-plug-on-dark shrink-0" />
            <h2 className="font-display text-[15px] font-bold text-white truncate">
              Offline Pay Queue
            </h2>
          </div>

          {pendingOfflineCount > 0 ? (
            <span className="bg-amber-400/15 text-amber-300 border border-amber-300/20 text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0">
              Pending settlement
            </span>
          ) : (
            <span className="bg-emerald-400/15 text-emerald-300 border border-emerald-300/20 text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0">
              All settled
            </span>
          )}
        </div>

        {queuedItems.length > 0 ? (
          <div className="mt-4 flex flex-col gap-2.5">
            {queuedItems.map((item) => (
              <div
                key={item.id}
                className="bg-white/[0.06] border border-white/10 rounded-2xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-white truncate">{item.merchant}</p>
                  <p className="text-[11px] text-white/65 truncate mt-0.5">
                    {item.location} • {item.method}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-[13px] font-bold text-white tabular-nums">
                    {formatUsdc(item.amountUsdc)}
                  </p>
                  <p className="text-[11px] font-semibold text-amber-300 mt-0.5">Queued</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 bg-white/[0.05] border border-white/10 rounded-2xl p-3.5 text-xs text-white/70">
            No pending offline QR receipts. Your Offline Reserve is ready for campus spots with weak
            signal.
          </div>
        )}

        {pendingOfflineCount > 0 && (
          <button
            type="button"
            onClick={settleAllOffline}
            disabled={isOfflineSimulated}
            className="w-full mt-3 rounded-xl bg-plug-600 hover:bg-plug-500 disabled:bg-white/15 disabled:text-white/55 text-white text-xs font-semibold py-2.5 px-3 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            {isOfflineSimulated
              ? 'Offline mode active — reconnect to settle'
              : 'Settle queue now'}
          </button>
        )}

        <div className="mt-3.5 flex items-start gap-2 text-[11.5px] leading-relaxed text-white/60">
          <Info className="size-3.5 shrink-0 mt-0.5 text-white/55" />
          <p>
            Will settle automatically on Solana once online. Reserved funds are locked from your
            Offline Reserve.
          </p>
        </div>
      </section>

      {/* 2. Recent Activity (White Card) */}
      <section className="rounded-[22px] bg-white border border-border p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[15px] font-bold text-ink">Recent Activity</h2>
          <button
            type="button"
            onClick={() => setActiveTab('escrow')}
            className="text-xs font-semibold text-plug-600 hover:underline cursor-pointer"
          >
            See all
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {recentActivities.length === 0 ? (
            <p className="text-xs text-muted py-3 text-center">No recent campus activity yet.</p>
          ) : (
            recentActivities.map((item) => {
              const { bg, Icon } = getActivityVisual(item)
              const isPositive = item.amountUsdc > 0
              const isOnChainZero = item.type === 'onchain' && item.amountUsdc === 0

              return (
                <div key={item.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`size-9 rounded-full flex items-center justify-center shrink-0 ${bg}`}
                    >
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-ink truncate">{item.title}</p>
                      <p className="text-[11px] text-muted truncate">{item.timestamp}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    {isOnChainZero ? (
                      item.txSignature ? (
                        <a
                          href={explorerTxUrl(item.txSignature)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-indigo-600 hover:underline inline-flex items-center gap-0.5"
                        >
                          <span>On-chain</span>
                          <ArrowUpRight className="size-3" />
                        </a>
                      ) : (
                        <span className="text-xs font-semibold text-indigo-600">On-chain</span>
                      )
                    ) : (
                      <span
                        className={`text-[13px] font-bold tabular-nums ${
                          isPositive ? 'text-emerald-600' : 'text-ink'
                        }`}
                      >
                        {formatUsdc(item.amountUsdc, true)}
                      </span>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>

        {recentOnChainTxs.length > 0 && (
          <div className="mt-4 pt-3.5 border-t border-border/80">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">
              Latest on-chain Devnet txs
            </p>
            <div className="mt-2 flex flex-col gap-1.5">
              {recentOnChainTxs.map((tx) => (
                <a
                  key={tx.signature}
                  href={explorerTxUrl(tx.signature)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 rounded-xl bg-surface hover:bg-[#eef2fb] px-3 py-2 text-xs transition-colors"
                >
                  <span className="font-mono text-ink/90 truncate">
                    {shortenAddress(tx.signature, 6)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 shrink-0">
                    <span>{tx.err ? 'Failed' : 'Confirmed'}</span>
                    <ArrowUpRight className="size-3" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. Network Details (White Card) */}
      <section className="rounded-[22px] bg-white border border-border p-5">
        <div className="flex items-center gap-2">
          <span className="size-7 rounded-lg bg-[#fff2ec] text-plug-600 flex items-center justify-center">
            <Layers className="size-4" />
          </span>
          <h2 className="font-display text-[15px] font-bold text-ink">Network details</h2>
        </div>

        <dl className="mt-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Network</dt>
            <dd className="font-semibold text-ink inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
              <span>Solana devnet</span>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Currency</dt>
            <dd className="font-semibold text-ink">Test SOL &amp; USDC</dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Wallet</dt>
            <dd>
              {wallet.connected ? (
                <button
                  type="button"
                  onClick={() => void handleCopyWallet()}
                  title="Copy wallet address"
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-ink hover:text-plug-600 transition-colors cursor-pointer"
                >
                  <span>{shortenAddress(wallet.address, 4)}</span>
                  {copiedAddress ? (
                    <Check className="size-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="size-3.5 text-muted" />
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenWalletModal}
                  className="font-semibold text-plug-600 hover:underline cursor-pointer"
                >
                  Not connected
                </button>
              )}
            </dd>
          </div>
        </dl>

        {wallet.connected && (
          <button
            type="button"
            onClick={() => void handleRequestAirdrop()}
            disabled={airdropping}
            className="mt-4 w-full rounded-xl border border-border bg-surface hover:bg-[#fff2ec] hover:border-plug-200 text-ink hover:text-plug-700 text-xs font-semibold py-2.5 px-3 inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {airdropping && <Loader2 className="size-3.5 animate-spin text-plug-600" />}
            <span>{airdropping ? 'Requesting Devnet SOL...' : 'Request 1 Test SOL Airdrop'}</span>
          </button>
        )}

        <div className="mt-4 pt-3.5 border-t border-border/80">
          <a
            href={explorerAddressUrl(commerceProgramId)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-plug-700 hover:text-plug-600 transition-colors"
          >
            <span>View campus contract</span>
            <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      </section>
    </aside>
  )
}
