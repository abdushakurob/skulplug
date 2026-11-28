import { BookOpen, CheckCircle2, ShieldCheck } from 'lucide-react'
import { useDashboard } from '../store'
import { formatNgnFromUsdc, formatUsdc } from '../utils'

const ESCROW_STEPS = [
  { step: 1, label: '1. Listed' },
  { step: 2, label: '2. Agreed' },
  { step: 3, label: '3. In Escrow' },
  { step: 4, label: '4. Meet & Release' },
] as const

export function ActiveEscrowCard({ onViewAll }: { onViewAll: () => void }) {
  const { escrows, confirmEscrowPickup, setActiveTab } = useDashboard()
  const activeEscrows = escrows.filter((e) => e.status === 'active')
  const primary = activeEscrows[0]

  return (
    <section className="rounded-[22px] border border-border bg-white p-5 shadow-[0_1px_2px_rgb(15_23_42/0.04)]">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-[17px] font-bold tracking-[-0.02em] text-ink">
            Active Escrow ({activeEscrows.length})
          </h2>
          {activeEscrows.length > 1 && (
            <span className="rounded-full bg-plug-50 px-2.5 py-0.5 text-[11px] font-semibold text-plug-700">
              +{activeEscrows.length - 1} more
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="cursor-pointer text-xs font-semibold text-plug-600 transition-colors hover:text-plug-700 hover:underline"
        >
          View all
        </button>
      </div>

      {primary ? (
        <div className="space-y-4">
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-[#fbfcfe] p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#fff2e8] text-plug-600">
                <BookOpen size={20} />
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-[15px] font-bold text-ink">
                  {primary.title}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  <span className="font-semibold text-body">{formatUsdc(primary.amountUsdc)}</span> (
                  {formatNgnFromUsdc(primary.amountUsdc)}) • Seller:{' '}
                  <span className="font-medium text-body">{primary.sellerHandle}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => confirmEscrowPickup(primary.id)}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-plug-600/40 bg-white px-4 text-xs font-semibold text-plug-600 transition-colors hover:bg-plug-600 hover:text-white"
            >
              Confirm Pickup
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {ESCROW_STEPS.map(({ step, label }) => {
              const isCompleted = step < primary.step
              const isCurrent = step === primary.step
              return (
                <div key={step} className="flex flex-col gap-1.5">
                  <div
                    className={`h-1.5 w-full rounded-full transition-colors ${
                      isCompleted
                        ? 'bg-emerald-500'
                        : isCurrent
                          ? 'bg-plug-600'
                          : 'bg-slate-200'
                    }`}
                  />
                  <span
                    className={`truncate text-[11px] ${
                      isCurrent
                        ? 'font-semibold text-plug-600'
                        : isCompleted
                          ? 'font-medium text-muted'
                          : 'text-slate-400'
                    }`}
                  >
                    {label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-[#fbfcfe] px-4 py-7 text-center">
          <div className="flex size-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={20} />
          </div>
          <p className="mt-2.5 text-sm font-semibold text-ink">No pending escrows</p>
          <p className="mt-0.5 max-w-xs text-xs text-muted">
            Buy any textbook, dorm gear, or tutoring gig with built-in Solana escrow protection.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('marketplace')}
            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-plug-50 px-3.5 py-1.5 text-xs font-semibold text-plug-700 hover:bg-plug-100"
          >
            <ShieldCheck size={14} />
            Explore protected listings
          </button>
        </div>
      )}
    </section>
  )
}
