import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { useDashboard } from '../store'
import type { CampusLocation, ListingCategory } from '../types'
import { formatNgnFromUsdc } from '../utils'

const CATEGORIES: ListingCategory[] = [
  'Textbooks',
  'Dorm gear',
  'Electronics',
  'Tutoring',
  'Design gigs',
]

const CAMPUSES: CampusLocation[] = ['Gidan Kwano', 'Bosso']

interface NewListingModalProps {
  open: boolean
  onClose: () => void
}

export function NewListingModal({ open, onClose }: NewListingModalProps) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-listing-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
    >
      <NewListingForm onClose={onClose} />
    </div>
  )
}

function NewListingForm({ onClose }: { onClose: () => void }) {
  const { publishListing, profile } = useDashboard()

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<ListingCategory>('Textbooks')
  const [campus, setCampus] = useState<CampusLocation>(profile.campus)
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  const parsedPrice = Number.parseFloat(price)
  const hasValidPrice = Number.isFinite(parsedPrice) && parsedPrice >= 0.1

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setError('Please enter a title for your item or service.')
      return
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0.1) {
      setError('Enter a valid price of at least 0.10 USDC.')
      return
    }

    publishListing({
      title: trimmedTitle,
      category,
      campus,
      priceUsdc: Number(parsedPrice.toFixed(2)),
      description: description.trim(),
    })

    setTitle('')
    setCategory('Textbooks')
    setCampus(profile.campus)
    setPrice('')
    setDescription('')
    setError('')
    onClose()
  }

  return (
    <div className="w-full max-w-[480px] rounded-[22px] bg-white p-6 shadow-2xl">
      <div className="flex items-center justify-between gap-4">
        <h2
          id="new-listing-modal-title"
          className="font-display text-[20px] font-bold tracking-tight text-ink"
        >
          Post a Campus Listing
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plug-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="listing-title"
            className="mb-1.5 block text-[13px] font-semibold text-body"
          >
            Item or Service Title
          </label>
          <input
            id="listing-title"
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (error) setError('')
            }}
            placeholder="e.g., Scientific Calculator fx-991EX"
            className="h-11 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="listing-category"
              className="mb-1.5 block text-[13px] font-semibold text-body"
            >
              Category
            </label>
            <select
              id="listing-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ListingCategory)}
              className="h-11 w-full rounded-xl border border-border-strong bg-white px-3 text-sm text-ink transition-colors focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="listing-campus"
              className="mb-1.5 block text-[13px] font-semibold text-body"
            >
              Campus Location
            </label>
            <select
              id="listing-campus"
              value={campus}
              onChange={(e) => setCampus(e.target.value as CampusLocation)}
              className="h-11 w-full rounded-xl border border-border-strong bg-white px-3 text-sm text-ink transition-colors focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
            >
              {CAMPUSES.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="listing-price"
            className="mb-1.5 block text-[13px] font-semibold text-body"
          >
            Price (USDC)
          </label>
          <input
            id="listing-price"
            type="number"
            inputMode="decimal"
            step="0.1"
            min="0.1"
            required
            value={price}
            onChange={(e) => {
              setPrice(e.target.value)
              if (error) setError('')
            }}
            placeholder="e.g., 5.00"
            className="h-11 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
          />
          <p className="mt-1.5 text-xs text-muted">
            {hasValidPrice
              ? `≈ ${formatNgnFromUsdc(parsedPrice)} equivalent • Protected by Solana escrow`
              : '≈ ₦0 equivalent • Enter price in USDC'}
          </p>
        </div>

        <div>
          <label
            htmlFor="listing-description"
            className="mb-1.5 flex items-center justify-between text-[13px] font-semibold text-body"
          >
            <span>Description</span>
            <span className="text-xs font-normal text-muted">Optional</span>
          </label>
          <textarea
            id="listing-description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Condition, pickup spot on campus, or service details..."
            className="w-full resize-none rounded-xl border border-border-strong bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-plug-600 focus:outline-none focus:ring-3 focus:ring-plug-600/15"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-plug-50 px-3 py-2 text-xs font-medium text-plug-700">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-full border border-border-strong bg-white px-5 text-sm font-semibold text-body transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plug-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-10 rounded-full bg-plug-600 px-5 text-sm font-semibold text-white shadow-button transition-colors hover:bg-plug-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plug-600"
          >
            Publish Listing
          </button>
        </div>
      </form>
    </div>
  )
}
