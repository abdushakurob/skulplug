import { useState } from 'react'
import {
  Activity,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Layers,
  QrCode,
  Radio,
  XCircle,
} from 'lucide-react'
import { commerceProgramId } from '@/lib/solana'
import { useWallet } from '@/lib/wallet'
import { useDashboard } from '../store'
import { explorerAddressUrl, explorerTxUrl, formatRelativeDate, shortenAddress } from '../utils'

interface RightRailProps {
  onOpenWalletModal: () => void
  onOpenRelay: () => void
}

export function RightRail({ onOpenWalletModal, onOpenRelay }: RightRailProps) {
  const { pendingOfflineCount, pushToast } = useDashboard()
  const wallet = useWallet()

  const [copiedAddress, setCopiedAddress] = useState(false)
  const recentTxs = wallet.signatures.slice(0, 5)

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

  return (
    <aside className="flex flex-col gap-5">
      {/* 1. Recent On-Chain Activity (White Card) */}
      <section className="rounded-[22px] border border-border bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="size-7 rounded-lg bg-[#eef2fb] text-[#234489] flex items-center justify-center shrink-0">
              <Activity className="size-4" />
            </span>
            <h2 className="font-display text-[15px] font-bold text-ink truncate">
              Recent On-Chain Activity
            </h2>
          </div>

          {wallet.connected && (
            <a
              href={explorerAddressUrl(wallet.address)}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-plug-600 hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              <span>Explorer</span>
              <ArrowUpRight className="size-3" />
            </a>
          )}
        </div>

        <div className="mt-4">
          {!wallet.connected ? (
            <div className="rounded-2xl bg-surface border border-border/80 p-4 text-center">
              <p className="text-xs text-muted leading-relaxed">
                Connect your Solana Devnet wallet to inspect live confirmed transactions.
              </p>
              <button
                type="button"
                onClick={onOpenWalletModal}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-plug-600 hover:text-plug-700 cursor-pointer"
              >
                <span>Connect wallet</span>
                <ArrowUpRight className="size-3.5" />
              </button>
            </div>
          ) : recentTxs.length === 0 ? (
            <div className="rounded-2xl bg-surface border border-border/80 p-4 text-center">
              <p className="text-xs text-muted leading-relaxed">
                No Solana Devnet transactions recorded for this address yet.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {recentTxs.map((tx) => {
                const failed = Boolean(tx.err)
                const timestamp = tx.blockTime
                  ? formatRelativeDate(new Date(tx.blockTime * 1000).toISOString())
                  : `Slot #${tx.slot.toLocaleString()}`

                return (
                  <a
                    key={tx.signature}
                    href={explorerTxUrl(tx.signature)}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-surface/60 hover:bg-[#eef2fb]/70 hover:border-[#cbd5e1] px-3 py-2.5 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`size-8 rounded-full flex items-center justify-center shrink-0 ${
                          failed
                            ? 'bg-rose-50 text-rose-600'
                            : 'bg-emerald-50 text-emerald-600'
                        }`}
                      >
                        {failed ? (
                          <XCircle className="size-4" />
                        ) : (
                          <CheckCircle2 className="size-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-semibold text-ink truncate">
                          {shortenAddress(tx.signature, 6)}
                        </p>
                        <p className="text-[11px] text-muted truncate">
                          {failed ? 'Failed' : 'Confirmed'} • {timestamp}
                        </p>
                      </div>
                    </div>

                    <ArrowUpRight className="size-4 text-muted group-hover:text-ink shrink-0 transition-colors" />
                  </a>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* 2. Offline Relay (Dark Navy Card) */}
      <section className="rounded-[22px] bg-[#0b1936] text-white p-5 border border-white/5 shadow-float">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Radio className="size-4 text-plug-on-dark shrink-0" />
            <h2 className="font-display text-[15px] font-bold text-white truncate">
              Offline Relay
            </h2>
          </div>

          {pendingOfflineCount > 0 && (
            <span className="bg-amber-400/15 text-amber-300 border border-amber-300/20 text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 tabular-nums">
              {pendingOfflineCount} pending
            </span>
          )}
        </div>

        <p className="mt-3 text-xs leading-relaxed text-white/75">
          Signed offline transactions don&apos;t wait for you to come online — any nearby online
          device can scan your QR and broadcast it straight to Solana Devnet.
        </p>

        <button
          type="button"
          onClick={onOpenRelay}
          className="mt-4 w-full rounded-xl bg-plug-600 hover:bg-plug-500 text-white text-xs font-semibold py-2.5 px-3 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <QrCode className="size-4 shrink-0" />
          <span>Open Relay Scanner</span>
        </button>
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
            <dd className="font-semibold text-ink">Test SOL / USDC-DEV</dd>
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
                  Connect
                </button>
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-4 pt-3.5 border-t border-border/80">
          <a
            href={explorerAddressUrl(commerceProgramId)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-plug-700 hover:text-plug-600 transition-colors"
          >
            <span>View campus contract</span>
            <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      </section>
    </aside>
  )
}
