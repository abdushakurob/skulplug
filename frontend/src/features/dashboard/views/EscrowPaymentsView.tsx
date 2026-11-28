import { useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Plus,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { useWallet } from '@/lib/wallet'
import { useDashboard } from '../store'
import type { CampusLocation } from '../types'
import { explorerTxUrl, formatNgnFromUsdc, formatUsdc } from '../utils'

const STEP_LABELS = ['1. Listed', '2. Agreed', '3. In Escrow', '4. Meet & Release']

export function EscrowPaymentsView({
  onOpenSend,
  onOpenRequest,
}: {
  onOpenSend: () => void
  onOpenRequest: () => void
}) {
  const wallet = useWallet()
  const {
    escrows,
    activities,
    confirmEscrowPickup,
    cancelEscrow,
    disputeEscrow,
    createCustomEscrow,
  } = useDashboard()

  const [subTab, setSubTab] = useState<'active' | 'history' | 'onchain'>('active')
  const [showCreate, setShowCreate] = useState(false)
  const [title, setTitle] = useState('')
  const [sellerHandle, setSellerHandle] = useState('')
  const [amount, setAmount] = useState('')
  const [campus, setCampus] = useState<CampusLocation>('Gidan Kwano')

  const activeEscrows = escrows.filter((e) => e.status === 'active')
  const pastEscrows = escrows.filter((e) => e.status !== 'active')
  const lockedTotal = activeEscrows.reduce((sum, e) => sum + e.amountUsdc, 0)

  const handleCreate = (e: FormEvent) => {
    e.preventDefault()
    const num = Number.parseFloat(amount)
    if (!title.trim() || !sellerHandle.trim() || Number.isNaN(num) || num <= 0) return
    if (createCustomEscrow({ title, sellerHandle, amountUsdc: num, campus })) {
      setTitle('')
      setSellerHandle('')
      setAmount('')
      setShowCreate(false)
      setSubTab('active')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">
            Payments &amp; Escrow
          </h1>
          <p className="mt-0.5 text-sm text-muted">
            Manage protected campus trades, direct USDC/SOL transfers, and Solana Devnet receipts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSend}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-ink hover:bg-surface"
          >
            <ArrowUpRight size={15} className="text-plug-600" />
            Send
          </button>
          <button
            type="button"
            onClick={onOpenRequest}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-ink hover:bg-surface"
          >
            <ArrowDownLeft size={15} className="text-emerald-600" />
            Request
          </button>
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-plug-600 px-4 text-xs font-semibold text-white shadow-button hover:bg-plug-700"
          >
            <Plus size={15} />
            New Escrow
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[18px] border border-border bg-white p-4">
          <p className="text-xs font-medium text-muted">Locked in Active Escrow</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{formatUsdc(lockedTotal)}</p>
          <p className="mt-0.5 text-xs text-muted">
            {activeEscrows.length} active trade{activeEscrows.length === 1 ? '' : 's'} •{' '}
            {formatNgnFromUsdc(lockedTotal)}
          </p>
        </div>
        <div className="rounded-[18px] border border-border bg-white p-4">
          <p className="text-xs font-medium text-muted">Completed &amp; Resolved</p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-700">
            {pastEscrows.filter((e) => e.status === 'released').length}
          </p>
          <p className="mt-0.5 text-xs text-muted">Zero-dispute campus pickups released</p>
        </div>
        <div className="rounded-[18px] border border-border bg-white p-4">
          <p className="text-xs font-medium text-muted">On-Chain Devnet Txs</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">
            {wallet.signatures.length}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {wallet.connected ? 'Synced from Solana Devnet' : 'Connect wallet to load'}
          </p>
        </div>
      </div>

      {/* Inline Create Custom Escrow Form */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-[20px] border border-plug-200 bg-[#fff9f6] p-5"
        >
          <h2 className="font-display text-base font-bold text-ink">Create Custom Campus Escrow</h2>
          <p className="mt-0.5 text-xs text-muted">
            Lock USDC safely until you inspect the item or service in person on campus.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Item or service title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
            />
            <input
              type="text"
              required
              placeholder="Seller @handle"
              value={sellerHandle}
              onChange={(e) => setSellerHandle(e.target.value)}
              className="h-10 rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
            />
            <input
              type="number"
              required
              min="0.1"
              step="0.1"
              placeholder="Amount (USDC)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-10 rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
            />
            <select
              value={campus}
              onChange={(e) => setCampus(e.target.value as CampusLocation)}
              className="h-10 rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
            >
              <option value="Gidan Kwano">Gidan Kwano</option>
              <option value="Bosso">Bosso</option>
            </select>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="h-9 cursor-pointer rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-body"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 cursor-pointer rounded-full bg-plug-600 px-5 text-xs font-semibold text-white hover:bg-plug-700"
            >
              Fund Escrow
            </button>
          </div>
        </form>
      )}

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        {[
          { id: 'active' as const, label: `Active Escrows (${activeEscrows.length})` },
          { id: 'history' as const, label: `Past Escrows & Activity (${activities.length})` },
          { id: 'onchain' as const, label: `On-Chain Solana Devnet (${wallet.signatures.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              subTab === tab.id
                ? 'bg-[#0b1936] text-white'
                : 'bg-white text-muted hover:bg-surface hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active Escrows Tab */}
      {subTab === 'active' && (
        <div className="space-y-4">
          {activeEscrows.length > 0 ? (
            activeEscrows.map((escrow) => (
              <div
                key={escrow.id}
                className="rounded-[20px] border border-border bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#fff2e8] text-plug-600">
                      <ShieldCheck size={20} />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-ink">{escrow.title}</h3>
                      <p className="mt-0.5 text-xs text-muted">
                        <strong className="text-body">{formatUsdc(escrow.amountUsdc)}</strong> (
                        {formatNgnFromUsdc(escrow.amountUsdc)}) • Seller: {escrow.sellerHandle} •{' '}
                        {escrow.campus}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">Funded {escrow.createdAt}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => confirmEscrowPickup(escrow.id)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-plug-600 px-4 text-xs font-semibold text-white hover:bg-plug-700"
                    >
                      <CheckCircle2 size={14} />
                      Confirm Pickup &amp; Release
                    </button>
                    <button
                      type="button"
                      onClick={() => disputeEscrow(escrow.id)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                    >
                      <AlertTriangle size={13} />
                      Dispute
                    </button>
                    <button
                      type="button"
                      onClick={() => cancelEscrow(escrow.id)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-border-strong bg-white px-3.5 text-xs font-semibold text-muted hover:text-red-600"
                    >
                      <XCircle size={13} />
                      Cancel
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-4 gap-2.5">
                  {STEP_LABELS.map((label, idx) => {
                    const stepNum = idx + 1
                    const done = stepNum < escrow.step
                    const current = stepNum === escrow.step
                    return (
                      <div key={label} className="space-y-1.5">
                        <div
                          className={`h-1.5 rounded-full ${
                            done ? 'bg-emerald-500' : current ? 'bg-plug-600' : 'bg-slate-200'
                          }`}
                        />
                        <span
                          className={`block truncate text-[11px] ${
                            current ? 'font-semibold text-plug-600' : 'text-muted'
                          }`}
                        >
                          {label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-[20px] border border-dashed border-border bg-white p-10 text-center">
              <p className="font-display text-base font-bold text-ink">No active escrows right now</p>
              <p className="mt-1 text-xs text-muted">
                Create a custom escrow above or click any listing in the Campus Marketplace.
              </p>
            </div>
          )}
        </div>
      )}

      {/* History & Activity Tab */}
      {subTab === 'history' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-[20px] border border-border bg-white p-5">
            <h3 className="mb-3 font-display text-base font-bold text-ink">
              Completed &amp; Past Escrows
            </h3>
            {pastEscrows.length > 0 ? (
              <ul className="divide-y divide-border">
                {pastEscrows.map((e) => (
                  <li key={e.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">{e.title}</p>
                      <p className="text-xs text-muted">
                        {e.sellerHandle} • {e.createdAt}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-ink">{formatUsdc(e.amountUsdc)}</p>
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                          e.status === 'released'
                            ? 'bg-emerald-50 text-emerald-700'
                            : e.status === 'disputed'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-muted'
                        }`}
                      >
                        {e.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-xs text-muted">
                Released, refunded, and disputed escrows will appear here.
              </p>
            )}
          </div>

          <div className="rounded-[20px] border border-border bg-white p-5">
            <h3 className="mb-3 font-display text-base font-bold text-ink">All Campus Activity</h3>
            <ul className="divide-y divide-border">
              {activities.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{a.title}</p>
                    <p className="text-xs text-muted">{a.subtitle}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    {a.amountUsdc !== 0 ? (
                      <span
                        className={`text-xs font-bold ${
                          a.amountUsdc > 0 ? 'text-emerald-600' : 'text-ink'
                        }`}
                      >
                        {formatUsdc(a.amountUsdc, true)}
                      </span>
                    ) : a.txSignature ? (
                      <a
                        href={explorerTxUrl(a.txSignature)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-plug-600 hover:underline"
                      >
                        Explorer <ExternalLink size={12} />
                      </a>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* On-Chain Solana Devnet Tab */}
      {subTab === 'onchain' && (
        <div className="rounded-[20px] border border-border bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-ink">
                Solana Devnet Transactions
              </h3>
              <p className="text-xs text-muted">
                Live signatures fetched directly from Solana Devnet RPC for your connected wallet.
              </p>
            </div>
            {wallet.connected && (
              <button
                type="button"
                onClick={() => void wallet.refreshBalance()}
                disabled={wallet.refreshing}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-white px-3.5 text-xs font-semibold text-body hover:bg-surface"
              >
                <RefreshCw size={13} className={wallet.refreshing ? 'animate-spin' : ''} />
                Refresh
              </button>
            )}
          </div>

          {wallet.signatures.length > 0 ? (
            <ul className="divide-y divide-border">
              {wallet.signatures.map((sig) => (
                <li key={sig.signature} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {sig.err ? 'Failed Devnet transaction' : 'Confirmed Devnet transaction'}
                    </p>
                    <p className="font-mono text-xs text-muted">
                      {sig.signature.slice(0, 14)}…{sig.signature.slice(-10)} •{' '}
                      {sig.blockTime ? new Date(sig.blockTime * 1000).toLocaleString() : 'Devnet'}
                    </p>
                  </div>
                  <a
                    href={explorerTxUrl(sig.signature)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-plug-50 px-3 py-1.5 text-xs font-semibold text-plug-700 hover:bg-plug-100"
                  >
                    View <ExternalLink size={12} />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-10 text-center text-xs text-muted">
              {wallet.connected
                ? 'No Solana Devnet transactions found yet for this wallet. Try requesting a Test SOL airdrop or sending SOL!'
                : 'Connect your Solana Devnet wallet to inspect live on-chain transactions.'}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
