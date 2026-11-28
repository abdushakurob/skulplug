import { useMemo, useState, type FormEvent } from 'react'
import { Check, CheckCircle2, ClipboardList, Copy, Store, Wallet, Zap } from 'lucide-react'
import { useWallet } from '@/lib/wallet'
import { useDashboard } from '../store'
import { buildSolanaPayUri, formatRelativeDate, formatSolWithUnit } from '../utils'
import { QrCodeImage } from './QrCodeImage'

export function BusinessCounterPanel() {
  const wallet = useWallet()
  const { businessOrders, createBusinessOrder, fulfillBusinessOrder, profile, pushToast } =
    useDashboard()

  const [itemSummary, setItemSummary] = useState('')
  const [amount, setAmount] = useState('')
  const [customerHandle, setCustomerHandle] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [copiedUri, setCopiedUri] = useState(false)

  const numericAmount = Math.max(0, Number.parseFloat(amount) || 0)

  const solanaPayUri = useMemo(() => {
    if (!wallet.connected || !wallet.address) return ''
    return buildSolanaPayUri({
      recipient: wallet.address,
      amount: numericAmount > 0 ? numericAmount : undefined,
      label: profile.fullName,
      memo: itemSummary.trim() || undefined,
    })
  }, [wallet.connected, wallet.address, numericAmount, profile.fullName, itemSummary])

  const todayTotal = useMemo(
    () => businessOrders.reduce((sum, o) => sum + o.amountSol, 0),
    [businessOrders],
  )

  const handleLogOrder = async (e: FormEvent) => {
    e.preventDefault()
    if (!itemSummary.trim() || numericAmount <= 0) return
    setSubmitting(true)
    try {
      await createBusinessOrder({
        itemSummary: itemSummary.trim(),
        amountSol: numericAmount,
        customerHandle: customerHandle.trim(),
        channel: 'Counter QR',
      })
      setCustomerHandle('')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCopyUri = async () => {
    if (!solanaPayUri) return
    try {
      await navigator.clipboard.writeText(solanaPayUri)
      setCopiedUri(true)
      window.setTimeout(() => setCopiedUri(false), 1800)
    } catch {
      pushToast('Unable to copy URI', 'Copy the Solana Pay link manually.', 'error')
    }
  }

  return (
    <section className="rounded-[22px] border border-plug-200 bg-gradient-to-br from-[#fff8f5] via-white to-white p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-plug-600 text-white">
            <Store size={18} />
          </span>
          <div>
            <h2 className="font-display text-[17px] font-bold text-ink">
              Campus Business Counter Hub
            </h2>
            <p className="text-xs text-muted">
              Generate real Solana Pay Counter QRs &amp; log incoming campus orders.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <Zap size={13} />
          Counter Volume: {formatSolWithUnit(todayTotal)}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Real Solana Pay Counter QR Generator */}
        <form
          onSubmit={(e) => void handleLogOrder(e)}
          className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-white p-4"
        >
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <div className="shrink-0">
              {wallet.connected && solanaPayUri ? (
                <div className="flex flex-col items-center">
                  <QrCodeImage
                    value={solanaPayUri}
                    size={132}
                    alt="Solana Pay counter QR code"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopyUri()}
                    className="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-[10px] font-semibold text-plug-600 hover:underline"
                  >
                    <Copy size={10} />
                    {copiedUri ? 'Copied Solana Pay URI' : 'Copy Solana Pay URI'}
                  </button>
                </div>
              ) : (
                <div className="flex size-[132px] flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-surface p-3 text-center">
                  <Wallet size={20} className="text-muted" />
                  <p className="mt-1.5 text-[11px] font-semibold text-ink">Wallet needed</p>
                  <p className="mt-0.5 text-[10px] leading-tight text-muted">
                    Connect a Solana wallet to generate scannable Counter QRs.
                  </p>
                </div>
              )}
            </div>

            <div className="w-full flex-1 space-y-2.5">
              <label className="block">
                <span className="text-[11px] font-semibold text-muted">Order / Item Memo</span>
                <input
                  type="text"
                  required
                  placeholder="e.g., Spiral Binding + Print"
                  value={itemSummary}
                  onChange={(e) => setItemSummary(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-[#f9fafc] px-3 text-xs text-ink focus:border-plug-600 focus:bg-white focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[11px] font-semibold text-muted">Amount (SOL)</span>
                  <input
                    type="number"
                    min="0.001"
                    step="0.001"
                    required
                    placeholder="0.05"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-border bg-[#f9fafc] px-3 text-xs font-semibold text-ink focus:border-plug-600 focus:bg-white focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-semibold text-muted">Customer (optional)</span>
                  <input
                    type="text"
                    placeholder="@student"
                    value={customerHandle}
                    onChange={(e) => setCustomerHandle(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-border bg-[#f9fafc] px-3 text-xs text-ink focus:border-plug-600 focus:bg-white focus:outline-none"
                  />
                </label>
              </div>
              <p className="text-[11px] text-muted">
                {wallet.connected
                  ? 'Scan with Phantom, Solflare, or SkulPlug QR Scanner to pay on Devnet.'
                  : 'Connect your Solana Devnet wallet to encode your receiving address.'}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !itemSummary.trim() || numericAmount <= 0}
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-plug-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-plug-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ClipboardList size={14} />
            {submitting
              ? 'Logging Order…'
              : `Log Counter Order (${formatSolWithUnit(numericAmount)})`}
          </button>
        </form>

        {/* Live Counter Orders */}
        <div className="flex flex-col rounded-2xl border border-border bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
              Counter Orders
            </h3>
            <span className="text-[11px] font-semibold text-ink">
              {businessOrders.filter((o) => o.status !== 'fulfilled').length} open
            </span>
          </div>

          {businessOrders.length > 0 ? (
            <div className="max-h-[220px] space-y-2.5 overflow-y-auto pr-1">
              {businessOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-[#fafbfd] px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-ink">{order.itemSummary}</p>
                    <p className="text-[11px] text-muted">
                      {order.customerHandle} • {order.channel} • {formatRelativeDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-xs font-bold text-emerald-700">
                      +{formatSolWithUnit(order.amountSol)}
                    </span>
                    {order.status === 'fulfilled' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        <CheckCircle2 size={11} />
                        Fulfilled
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void fulfillBusinessOrder(order.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#0b1936] px-2.5 py-1 text-[10px] font-semibold text-white transition-colors hover:bg-plug-600"
                      >
                        <Check size={11} />
                        Mark Fulfilled
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
              <p className="text-xs font-semibold text-ink">No counter orders logged yet</p>
              <p className="mt-1 max-w-xs text-[11px] text-muted">
                Enter an item and SOL amount on the left to generate a Solana Pay QR and log the order.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
