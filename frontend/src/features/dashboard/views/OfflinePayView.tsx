import { CheckCircle2, QrCode, RefreshCw, Shield, Wifi, WifiOff } from 'lucide-react'
import { useDashboard } from '../store'
import { formatNgnFromUsdc, formatUsdc } from '../utils'

const RESERVE_PRESETS = [10, 15, 25, 50]

export function OfflinePayView({ onOpenScanQr }: { onOpenScanQr: () => void }) {
  const {
    offlineQueue,
    offlineReserveUsdc,
    queuedOfflineTotal,
    isOfflineSimulated,
    toggleOfflineSimulation,
    updateOfflineReserve,
    settleOfflineItem,
    settleAllOffline,
  } = useDashboard()

  const pending = offlineQueue.filter((q) => q.status === 'queued')
  const settled = offlineQueue.filter((q) => q.status === 'settled')
  const usedPct = Math.min(100, Math.round((queuedOfflineTotal / offlineReserveUsdc) * 100))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">
            Offline QR Payments
          </h1>
          <p className="mt-0.5 text-sm text-muted">
            Sign campus counter QR payments without internet; locked reserve settles automatically
            on Solana Devnet once reconnected.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenScanQr}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-plug-600 px-4 text-xs font-semibold text-white shadow-button hover:bg-plug-700"
        >
          <QrCode size={15} />
          Queue Offline QR Pay
        </button>
      </div>

      {/* Network Mode Simulator + Offline Reserve */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-[22px] bg-[#0b1936] p-5 text-white">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className={`flex size-11 items-center justify-center rounded-2xl ${
                  isOfflineSimulated
                    ? 'bg-amber-400/20 text-amber-300'
                    : 'bg-emerald-400/20 text-emerald-300'
                }`}
              >
                {isOfflineSimulated ? <WifiOff size={20} /> : <Wifi size={20} />}
              </span>
              <div>
                <p className="font-display text-base font-bold">
                  {isOfflineSimulated ? 'Offline Mode Simulated' : 'Online • Devnet Ready'}
                </p>
                <p className="mt-0.5 text-xs text-white/70">
                  {isOfflineSimulated
                    ? 'New QR scans queue locally against your Offline Reserve.'
                    : 'Connected to Solana Devnet. Queued receipts can settle now.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleOfflineSimulation}
              className={`h-9 shrink-0 cursor-pointer rounded-full px-4 text-xs font-semibold transition-colors ${
                isOfflineSimulated
                  ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {isOfflineSimulated ? 'Go Online' : 'Simulate Offline'}
            </button>
          </div>

          <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/70">Offline Reserve Utilization</span>
              <span className="font-semibold">
                {formatUsdc(queuedOfflineTotal)} / {formatUsdc(offlineReserveUsdc)}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-plug-500 transition-all"
                style={{ width: `${usedPct}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-white/60">
              Remaining instant offline spend:{' '}
              <strong className="text-white">
                {formatUsdc(Math.max(0, offlineReserveUsdc - queuedOfflineTotal))}
              </strong>
            </p>
          </div>
        </div>

        {/* Adjust Offline Reserve */}
        <div className="flex flex-col justify-between rounded-[22px] border border-border bg-white p-5">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-plug-50 text-plug-600">
                <Shield size={18} />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-ink">Offline Reserve Cap</h2>
                <p className="text-xs text-muted">
                  Maximum USDC locked for signed offline campus QR purchases.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {RESERVE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => updateOfflineReserve(preset)}
                  className={`h-9 cursor-pointer rounded-full px-4 text-xs font-semibold transition-colors ${
                    offlineReserveUsdc === preset
                      ? 'bg-plug-600 text-white'
                      : 'border border-border bg-[#f8fafc] text-body hover:border-plug-200'
                  }`}
                >
                  {preset.toFixed(2)} USDC
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl bg-[#f8fafc] px-4 py-3 text-xs">
            <span className="text-muted">Reserve NGN Equivalent</span>
            <strong className="text-ink">{formatNgnFromUsdc(offlineReserveUsdc)}</strong>
          </div>
        </div>
      </div>

      {/* Queued Items */}
      <div className="rounded-[22px] border border-border bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Pending Settlement Queue ({pending.length})
            </h2>
            <p className="text-xs text-muted">
              Cryptographically signed QR receipts awaiting Solana Devnet broadcast.
            </p>
          </div>

          {pending.length > 0 && (
            <button
              type="button"
              disabled={isOfflineSimulated}
              onClick={settleAllOffline}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-plug-600 px-4 text-xs font-semibold text-white hover:bg-plug-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={13} />
              {isOfflineSimulated
                ? 'Reconnect to Settle'
                : `Settle All (${formatUsdc(queuedOfflineTotal)})`}
            </button>
          )}
        </div>

        {pending.length > 0 ? (
          <div className="space-y-3">
            {pending.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-[#fafbfd] p-4"
              >
                <div>
                  <p className="font-display text-sm font-bold text-ink">{item.merchant}</p>
                  <p className="text-xs text-muted">
                    {item.location} • {item.method} • {item.createdAt}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm font-bold text-ink">{formatUsdc(item.amountUsdc)}</p>
                    <p className="text-[11px] font-medium text-amber-600">Queued</p>
                  </div>
                  <button
                    type="button"
                    disabled={isOfflineSimulated}
                    onClick={() => settleOfflineItem(item.id)}
                    className="h-8.5 cursor-pointer rounded-full border border-plug-600/40 bg-white px-3.5 text-xs font-semibold text-plug-600 hover:bg-plug-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Settle
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center py-8 text-center">
            <CheckCircle2 size={28} className="text-emerald-500" />
            <p className="mt-2 text-sm font-semibold text-ink">All offline payments settled!</p>
            <p className="text-xs text-muted">No pending receipts in your Offline Pay Queue.</p>
          </div>
        )}
      </div>

      {/* Settled History */}
      {settled.length > 0 && (
        <div className="rounded-[22px] border border-border bg-white p-5">
          <h3 className="mb-3 font-display text-base font-bold text-ink">
            Recently Settled Offline Receipts ({settled.length})
          </h3>
          <ul className="divide-y divide-border">
            {settled.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3 text-xs">
                <div>
                  <p className="font-semibold text-ink">{item.merchant}</p>
                  <p className="text-muted">
                    {item.location} • {item.createdAt}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-ink">{formatUsdc(item.amountUsdc)}</p>
                  <span className="text-[11px] font-semibold text-emerald-600">
                    Settled on Devnet
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
