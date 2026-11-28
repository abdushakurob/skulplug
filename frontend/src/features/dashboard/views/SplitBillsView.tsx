import { useState, type FormEvent } from 'react'
import { Check, CheckCircle2, Plus, Split, Users } from 'lucide-react'
import { useDashboard } from '../store'
import { formatNgnFromUsdc, formatUsdc } from '../utils'

export function SplitBillsView() {
  const { splitBills, createSplitBill, payMySplitShare, markParticipantPaid, settleSplitBill } =
    useDashboard()

  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Utilities')
  const [total, setTotal] = useState('12.00')
  const [handlesInput, setHandlesInput] = useState('@tunde_gk, @sadiq_tech, @aminu_csc')

  const parsedHandles = handlesInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const numericTotal = Math.max(0, Number.parseFloat(total) || 0)
  const perPerson = numericTotal / (parsedHandles.length + 1)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || numericTotal <= 0 || parsedHandles.length === 0) return
    createSplitBill({
      title,
      category,
      totalUsdc: numericTotal,
      participantHandles: parsedHandles,
    })
    setTitle('')
    setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">
            Split Bills
          </h1>
          <p className="mt-0.5 text-sm text-muted">
            Split hostel Wi-Fi, light bills, group project prints, and dining tabs seamlessly.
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
          onSubmit={handleSubmit}
          className="rounded-[20px] border border-plug-200 bg-[#fff9f6] p-5"
        >
          <h2 className="font-display text-base font-bold text-ink">Create Group Split Bill</h2>
          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="text-xs font-semibold text-muted">Bill Title</span>
              <input
                type="text"
                required
                placeholder="e.g., Hostel NEPA Token"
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
              <span className="text-xs font-semibold text-muted">Total Amount (USDC)</span>
              <input
                type="number"
                required
                min="0.5"
                step="0.5"
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm font-semibold text-ink focus:border-plug-600 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-muted">Friends (@handles)</span>
              <input
                type="text"
                required
                value={handlesInput}
                onChange={(e) => setHandlesInput(e.target.value)}
                placeholder="@tunde_gk, @sadiq_tech"
                className="mt-1 h-10 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink focus:border-plug-600 focus:outline-none"
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              Split evenly across <strong className="text-ink">{parsedHandles.length + 1} people</strong>:{' '}
              <strong className="text-plug-700">{formatUsdc(perPerson)}</strong> each (
              {formatNgnFromUsdc(perPerson)})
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
                className="h-9 cursor-pointer rounded-full bg-plug-600 px-5 text-xs font-semibold text-white hover:bg-plug-700"
              >
                Create Split
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {splitBills.map((bill) => {
          const paidCount = bill.participants.filter((p) => p.paid).length
          const totalCount = bill.participants.length
          const pct = Math.round((paidCount / totalCount) * 100)
          const myUnpaid = bill.participants.find((p) => p.isMe && !p.paid)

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
                        {bill.category} • Created by {bill.createdBy} • {bill.createdAt}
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

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">{formatUsdc(bill.totalUsdc)}</span>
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

                {/* Participants */}
                <ul className="mt-4 divide-y divide-border/70">
                  {bill.participants.map((p) => (
                    <li key={p.id} className="flex items-center justify-between py-2.5 text-xs">
                      <div className="flex items-center gap-2">
                        <Users size={13} className="text-muted" />
                        <span className="font-semibold text-ink">{p.name}</span>
                        <span className="text-muted">{p.handle}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-semibold text-body">{formatUsdc(p.shareUsdc)}</span>
                        {p.paid ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                            <Check size={11} /> Paid
                          </span>
                        ) : p.isMe ? (
                          <button
                            type="button"
                            onClick={() => payMySplitShare(bill.id)}
                            className="cursor-pointer rounded-full bg-plug-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-plug-700"
                          >
                            Pay Share
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => markParticipantPaid(bill.id, p.id)}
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
                      onClick={() => payMySplitShare(bill.id)}
                      className="h-9 cursor-pointer rounded-full bg-plug-600 px-4 text-xs font-semibold text-white hover:bg-plug-700"
                    >
                      Pay My Share ({formatUsdc(myUnpaid.shareUsdc)})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => settleSplitBill(bill.id)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-ink hover:bg-surface"
                  >
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    Settle Group Bill
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
