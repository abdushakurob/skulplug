import { useState } from 'react'
import { BookOpen, CheckCircle2, ExternalLink, ShieldCheck } from 'lucide-react'
import { useDashboard } from '../store'
import { explorerTxUrl, formatRelativeDate, formatSolWithUnit } from '../utils'

const ESCROW_STEPS = [
  { step: 1, label: '1. Listed' },
  { step: 2, label: '2. Agreed' },
  { step: 3, label: '3. In Escrow' },
  { step: 4, label: '4. Meet & Release' },
] as const

export function ActiveEscrowCard({ onViewAll }: { onViewAll: () => void }) {
  const { escrows, confirmEscrowPickup } = useDashboard()
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

  const activeEscrows = escrows.filter((e) => e.status === 'active')
  const primary = activeEscrows[0]

  const handleConfirm = async (id: string) => {
    setConfirmingId(id)
    try {
      await confirmEscrowPickup(id)
    } finally {
      setConfirmingId(null)
    }
  }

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
          View Escrows
        </button>
      </div>

      {primary ? (
        <div className="space-y-4">
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-[#fbfcfe] p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#fff2e8] text-plug-600">
                <BookOpen size={20} />
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-[15px] font-bold text-ink">
                  {primary.title}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
                  <span className="font-semibold text-body">
                    {formatSolWithUnit(primary.amountSol)}
                  </span>
                  <span>•</span>
                  <span>
                    Seller: <span className="font-medium text-body">{primary.sellerHandle}</span>
                  </span>
                  <span>•</span>
                  <span>{primary.campus}</span>
                  <span>•</span>
                  <span>{formatRelativeDate(primary.createdAt)}</span>
                </div>
                {primary.txSignature && (
                  <a
                    href={explorerTxUrl(primary.txSignature)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-plug-600 hover:underline"
                  >
                    Devnet Receipt <ExternalLink size={11} />
                  </a>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={confirmingId === primary.id}
              onClick={() => void handleConfirm(primary.id)}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-plug-600/40 bg-white px-4 text-xs font-semibold text-plug-600 transition-colors hover:bg-plug-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle2 size={14} />
              {confirmingId === primary.id ? 'Releasing…' : 'Confirm Pickup'}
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
            <ShieldCheck size={20} />
          </div>
          <p className="mt-2.5 text-sm font-semibold text-ink">No active escrows</p>
          <p className="mt-0.5 max-w-xs text-xs text-muted">
            Fund an item from the campus marketplace or create a direct Solana Devnet escrow.
          </p>
          <button
            type="button"
            onClick={onViewAll}
            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-plug-50 px-4 py-1.5 text-xs font-semibold text-plug-700 transition-colors hover:bg-plug-100"
          >
            View Escrows
          </button>
        </div>
      )}
    </section>
  )
}
