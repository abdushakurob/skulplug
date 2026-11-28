import { useMemo, useState, type FormEvent } from 'react'
import { Check, CheckCircle2, QrCode, Store, Zap } from 'lucide-react'
import { useDashboard } from '../store'
import { formatNgnFromUsdc, formatUsdc, generateQrMatrix } from '../utils'

export function BusinessCounterPanel() {
  const { businessOrders, createBusinessCharge, completeBusinessOrder, profile } = useDashboard()
  const [itemSummary, setItemSummary] = useState('Spiral Binding + 30pg Print')
  const [amount, setAmount] = useState('2.50')
  const [customerHandle, setCustomerHandle] = useState('')

  const numericAmount = Math.max(0, Number.parseFloat(amount) || 0)

  const qrMatrix = useMemo(
    () =>
      generateQrMatrix(
        `skulplug://counter?merchant=${profile.handle}&item=${itemSummary}&amount=${numericAmount.toFixed(2)}`,
        21,
      ),
    [profile.handle, itemSummary, numericAmount],
  )

  const todayTotal = useMemo(
    () => businessOrders.reduce((sum, o) => sum + o.amountUsdc, 0),
    [businessOrders],
  )

  const handleSimulatePay = (e: FormEvent) => {
    e.preventDefault()
    if (!itemSummary.trim() || numericAmount <= 0) return
    createBusinessCharge(itemSummary, numericAmount, customerHandle)
    setCustomerHandle('')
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
              Generate instant counter QR charges &amp; track incoming student orders.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <Zap size={13} />
          Today&apos;s Counter Volume: {formatUsdc(todayTotal)}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Counter QR Charge Generator */}
        <form
          onSubmit={handleSimulatePay}
          className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-white p-4"
        >
          <div className="flex items-start gap-4">
            <div className="shrink-0 rounded-xl border border-border bg-white p-2 shadow-2xs">
              <svg
                width="96"
                height="96"
                viewBox="0 0 21 21"
                role="img"
                aria-label="Campus counter payment QR code"
                className="block"
              >
                <rect width="21" height="21" fill="#ffffff" />
                {qrMatrix.map((row, r) =>
                  row.map(
                    (on, c) =>
                      on && (
                        <rect
                          key={`${r}-${c}`}
                          x={c}
                          y={r}
                          width="1"
                          height="1"
                          rx="0.15"
                          fill="#0b1936"
                        />
                      ),
                  ),
                )}
              </svg>
              <p className="mt-1.5 text-center text-[10px] font-semibold text-plug-600">
                COUNTER QR
              </p>
            </div>

            <div className="flex-1 space-y-2.5">
              <label className="block">
                <span className="text-[11px] font-semibold text-muted">Order / Item</span>
                <input
                  type="text"
                  required
                  value={itemSummary}
                  onChange={(e) => setItemSummary(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-[#f9fafc] px-3 text-xs text-ink focus:border-plug-600 focus:bg-white focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[11px] font-semibold text-muted">Amount (USDC)</span>
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    required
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
                Equivalent: <strong className="text-body">{formatNgnFromUsdc(numericAmount)}</strong>
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-plug-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-plug-700"
          >
            <QrCode size={14} />
            Record / Simulate Counter QR Payment ({formatUsdc(numericAmount)})
          </button>
        </form>

        {/* Live Incoming Counter Orders */}
        <div className="flex flex-col rounded-2xl border border-border bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
              Incoming Counter Orders
            </h3>
            <span className="text-[11px] font-semibold text-ink">
              {businessOrders.filter((o) => o.status !== 'fulfilled').length} open
            </span>
          </div>

          <div className="space-y-2.5 overflow-y-auto max-h-[210px] pr-1">
            {businessOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-[#fafbfd] px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink">{order.itemSummary}</p>
                  <p className="text-[11px] text-muted">
                    {order.customerHandle} • {order.channel} • {order.createdAt}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs font-bold text-emerald-700">
                    +{formatUsdc(order.amountUsdc)}
                  </span>
                  {order.status === 'fulfilled' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      <CheckCircle2 size={11} />
                      Done
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => completeBusinessOrder(order.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#0b1936] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-plug-600"
                    >
                      <Check size={11} />
                      Fulfill
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
