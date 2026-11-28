import { useState, type FormEvent } from 'react'
import { Check, CheckCircle2, ExternalLink, Plus, QrCode, Split, Users } from 'lucide-react'
import { QrCodeImage } from '../components/QrCodeImage'
import { useDashboard } from '../store'
import {
  buildSolanaPayUri,
  explorerTxUrl,
  formatRelativeDate,
  formatSolWithUnit,
  isValidSolanaAddress,
} from '../utils'

export function SplitBillsView() {
  const { splitBills, createSplitBill, payMySplitShare, markParticipantPaid, settleSplitBill } =
    useDashboard()

  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Utilities')
  const [total, setTotal] = useState('')
  const [handlesInput, setHandlesInput] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [qrOpenByBillId, setQrOpenByBillId] = useState<Record<string, boolean>>({})

  const parsedHandles = handlesInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const numericTotal = Math.max(0, Number.parseFloat(total) || 0)
  const totalPeople = parsedHandles.length + 1
  const perPerson = totalPeople > 0 ? numericTotal / totalPeople : 0

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || numericTotal <= 0 || parsedHandles.length === 0) return
    setSubmitting(true)
    try {
      const ok = await createSplitBill({
        title: title.trim(),
        category,
        totalSol: numericTotal,
        participantHandles: parsedHandles,
      })
      if (ok) {
        setTitle('')
        setTotal('')
        setHandlesInput('')
        setShowForm(false)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const toggleQr = (billId: string) => {
    setQrOpenByBillId((prev) => ({ ...prev, [billId]: !prev[billId] }))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">
            Split Bills
          </h1>
          <p className="mt-0.5 text-sm text-muted">
            Split hostel Wi-Fi, utility tokens, group prints, and shared meals in SOL with instant Solana Pay QRs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-plug-600 px-4 text-xs font-semibold text-white shadow-button hover:bg-plug-700"
        >
          <Plus size={15} />
          New Split Bill
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="rounded-[20px] border border-plug-200 bg-[#fff9f6] p-5"
        >
          <h2 className="font-display text-base font-bold text-ink">New Split Bill</h2>
          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="text-xs font-semibold text-muted">Bill Title</span>
              <input
                type="text"
                required
                placeholder="e.g., Hostel Wi-Fi Renewal"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-muted">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
              >
                <option value="Utilities">Utilities</option>
                <option value="Academics">Academics</option>
                <option value="Food & Hangout">Food &amp; Hangout</option>
                <option value="Transport">Transport</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-muted">Total SOL</span>
              <input
                type="number"
                required
                min="0.001"
                step="0.001"
                placeholder="0.20"
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm font-semibold text-ink focus:border-plug-600 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-muted">Roommates / Friends (@handles)</span>
              <input
                type="text"
                required
                value={handlesInput}
                onChange={(e) => setHandlesInput(e.target.value)}
                placeholder="@friend1, @friend2"
                className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              Split evenly across <strong className="text-ink">{totalPeople} people</strong>:{' '}
              <strong className="text-plug-700">{formatSolWithUnit(perPerson)}</strong> each
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="h-9 cursor-pointer rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-body"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="h-9 cursor-pointer rounded-full bg-plug-600 px-5 text-xs font-semibold text-white hover:bg-plug-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? 'Creating…' : 'Create Split Bill'}
              </button>
            </div>
          </div>
        </form>
      )}

      {splitBills.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {splitBills.map((bill) => {
            const paidCount = bill.participants.filter((p) => p.paid).length
            const totalCount = bill.participants.length
            const pct = totalCount > 0 ? Math.round((paidCount / totalCount) * 100) : 0
            const myUnpaid = bill.participants.find((p) => p.isMe && !p.paid)
            const shareSol =
              bill.participants[0]?.shareSol ??
              (totalCount > 0 ? Number((bill.totalSol / totalCount).toFixed(4)) : bill.totalSol)
            const showQr = Boolean(qrOpenByBillId[bill.id])
            const canBuildQr = isValidSolanaAddress(bill.creatorWallet)
            const qrUri = canBuildQr
              ? buildSolanaPayUri({
                  recipient: bill.creatorWallet,
                  amount: shareSol,
                  label: bill.title,
                  memo: `Split share for ${bill.title}`,
                })
              : ''

            return (
              <div
                key={bill.id}
                className="flex flex-col justify-between rounded-[22px] border border-border bg-white p-5 shadow-2xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-plug-50 text-plug-600">
                        <Split size={18} />
                      </span>
                      <div>
                        <h3 className="font-display text-base font-bold text-ink">{bill.title}</h3>
                        <p className="text-xs text-muted">
                          {bill.category} • By {bill.creatorHandle} •{' '}
                          {formatRelativeDate(bill.createdAt)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        bill.status === 'settled'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {bill.status === 'settled' ? 'Settled' : `${paidCount}/${totalCount} Paid`}
                    </span>
                  </div>

                  {/* Summary & Progress Bar */}
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-ink">
                        {formatSolWithUnit(bill.totalSol)} total ({formatSolWithUnit(shareSol)} / person)
                      </span>
                      <span className="text-muted">{pct}% collected</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${
                          bill.status === 'settled' ? 'bg-emerald-500' : 'bg-plug-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Toggleable Solana Pay QR for roommates */}
                  <div className="mt-3.5">
                    <button
                      type="button"
                      onClick={() => toggleQr(bill.id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-surface px-3 py-1.5 text-[11px] font-semibold text-body transition-colors hover:border-plug-200 hover:bg-plug-50 hover:text-plug-700"
                    >
                      <QrCode size={13} />
                      {showQr ? 'Hide Share Payment QR' : 'Show Share Payment QR'}
                    </button>

                    {showQr && (
                      <div className="mt-3 flex flex-col items-center rounded-2xl border border-border bg-[#fbfcfe] p-4 text-center">
                        {canBuildQr && qrUri ? (
                          <>
                            <QrCodeImage
                              value={qrUri}
                              size={168}
                              alt={`Solana Pay QR for ${bill.title}`}
                            />
                            <p className="mt-2 text-xs font-semibold text-ink">
                              Scan to pay {formatSolWithUnit(shareSol)}
                            </p>
                            <p className="mt-0.5 text-[11px] text-muted">
                              Pays {bill.creatorHandle} directly on Solana Devnet
                            </p>
                          </>
                        ) : (
                          <p className="text-xs text-muted">
                            Connect a Solana wallet on the creator account to generate a scannable Solana Pay QR.
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Participants */}
                  <ul className="mt-4 divide-y divide-border/70">
                    {bill.participants.map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                        <div className="flex min-w-0 items-center gap-2">
                          <Users size={13} className="shrink-0 text-muted" />
                          <span className="truncate font-semibold text-ink">{p.name}</span>
                          <span className="truncate text-muted">{p.handle}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="font-semibold text-body">
                            {formatSolWithUnit(p.shareSol)}
                          </span>
                          {p.txSignature && (
                            <a
                              href={explorerTxUrl(p.txSignature)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-plug-600 hover:underline"
                            >
                              Tx <ExternalLink size={10} />
                            </a>
                          )}
                          {p.paid ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              <Check size={11} /> Paid
                            </span>
                          ) : p.isMe ? (
                            <button
                              type="button"
                              onClick={() => void payMySplitShare(bill.id)}
                              className="cursor-pointer rounded-full bg-plug-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-plug-700"
                            >
                              Pay My Share
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void markParticipantPaid(bill.id, p.id)}
                              className="cursor-pointer rounded-full border border-border-strong bg-white px-2.5 py-1 text-[10px] font-semibold text-body hover:bg-surface"
                            >
                              Mark Paid
                            </button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {bill.status !== 'settled' && (
                  <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-border pt-3.5">
                    {myUnpaid && (
                      <button
                        type="button"
                        onClick={() => void payMySplitShare(bill.id)}
                        className="h-9 cursor-pointer rounded-full bg-plug-600 px-4 text-xs font-semibold text-white hover:bg-plug-700"
                      >
                        Pay My Share ({formatSolWithUnit(myUnpaid.shareSol)})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void settleSplitBill(bill.id)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-ink hover:bg-surface"
                    >
                      <CheckCircle2 size={14} className="text-emerald-600" />
                      Settle Bill
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-[22px] border border-dashed border-border bg-white px-6 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-plug-50 text-plug-600">
            <Split size={22} />
          </div>
          <p className="mt-3 font-display text-base font-bold text-ink">No split bills yet</p>
          <p className="mt-1 max-w-sm text-xs text-muted">
            Split a shared hostel utility, meal, or print bill in SOL and share a scannable Solana Pay QR with roommates.
          </p>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-plug-600 px-4 text-xs font-semibold text-white hover:bg-plug-700"
          >
            <Plus size={14} />
            New Split Bill
          </button>
        </div>
      )}
    </div>
  )
}
