import { useMemo, useState } from 'react'
import {
  BookOpen,
  Compass,
  GraduationCap,
  Laptop,
  MapPin,
  Palette,
  Plus,
  Wind,
} from 'lucide-react'
import { useDashboard } from '../store'
import type { CampusLocation, Listing, ListingCategory } from '../types'
import { CATEGORY_STYLES, formatNgnFromUsdc, formatUsdc } from '../utils'

const ALL_CATEGORIES: ('All' | ListingCategory)[] = [
  'All',
  'Textbooks',
  'Dorm gear',
  'Electronics',
  'Tutoring',
  'Design gigs',
]

const SERVICE_CATEGORIES: ('All' | ListingCategory)[] = ['All', 'Tutoring', 'Design gigs']

function CategoryIcon({ category, title }: { category: ListingCategory; title: string }) {
  const tone = CATEGORY_STYLES[category]
  const cls = tone.iconColor
  if (category === 'Textbooks') return <BookOpen size={28} className={cls} strokeWidth={1.75} />
  if (category === 'Electronics') return <Laptop size={28} className={cls} strokeWidth={1.75} />
  if (category === 'Tutoring') return <GraduationCap size={28} className={cls} strokeWidth={1.75} />
  if (category === 'Design gigs') return <Palette size={28} className={cls} strokeWidth={1.75} />
  if (title.toLowerCase().includes('board') || title.toLowerCase().includes('draw')) {
    return <Compass size={28} className="text-[#c98512]" strokeWidth={1.75} />
  }
  return <Wind size={28} className={cls} strokeWidth={1.75} />
}

export function MarketplaceGrid({
  mode = 'all',
  onSelectListing,
  onOpenNewListing,
}: {
  mode?: 'all' | 'services'
  onSelectListing: (listing: Listing) => void
  onOpenNewListing: () => void
}) {
  const { listings, searchQuery, setSearchQuery } = useDashboard()
  const [selectedCategory, setSelectedCategory] = useState<'All' | ListingCategory>('All')
  const [campusFilter, setCampusFilter] = useState<'All' | CampusLocation>('All')

  const categoryPills = mode === 'services' ? SERVICE_CATEGORIES : ALL_CATEGORIES

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return listings.filter((item) => {
      if (mode === 'services' && !item.isService) return false
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false
      if (campusFilter !== 'All' && item.campus !== campusFilter) return false
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.category.toLowerCase().includes(q) &&
        !item.campus.toLowerCase().includes(q) &&
        !item.sellerHandle.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [listings, mode, selectedCategory, campusFilter, searchQuery])

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-[19px] font-bold tracking-[-0.02em] text-ink">
            {mode === 'services' ? 'Campus Services & Gigs' : 'Campus Marketplace'}
          </h2>
          {mode === 'services' && (
            <p className="mt-0.5 text-xs text-muted">
              Book verified student tutors, designers, and campus services with escrow protection.
            </p>
          )}
        </div>
        <span className="text-xs font-medium text-muted">
          {filtered.length} listing{filtered.length === 1 ? '' : 's'} near FUTMinna
        </span>
      </div>

      {/* Category & Campus Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {categoryPills.map((cat) => {
            const active = selectedCategory === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`h-8.5 cursor-pointer rounded-full px-4 text-xs transition-colors ${
                  active
                    ? 'bg-plug-600 font-semibold text-white shadow-xs'
                    : 'border border-border bg-white font-medium text-body hover:border-border-strong hover:bg-surface'
                }`}
              >
                {cat === 'All' && mode === 'services' ? 'All Services' : cat}
              </button>
            )
          })}
        </div>

        <div className="inline-flex items-center gap-1 rounded-full border border-border bg-white p-1">
          {(['All', 'Gidan Kwano', 'Bosso'] as const).map((campus) => (
            <button
              key={campus}
              type="button"
              onClick={() => setCampusFilter(campus)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                campusFilter === campus
                  ? 'bg-[#0b1936] text-white'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {campus !== 'All' && <MapPin size={10} />}
              {campus === 'All' ? 'All Campuses' : campus}
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((listing) => {
            const isWarmDorm =
              listing.category === 'Dorm gear' &&
              (listing.title.toLowerCase().includes('board') ||
                listing.title.toLowerCase().includes('draw'))
            const headerBg = isWarmDorm ? 'bg-[#fef7e4]' : CATEGORY_STYLES[listing.category].bg

            return (
              <button
                key={listing.id}
                type="button"
                onClick={() => onSelectListing(listing)}
                className="group flex cursor-pointer flex-col rounded-[20px] border border-border bg-white p-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-plug-200 hover:shadow-[0_10px_28px_-14px_rgb(15_23_42/0.18)]"
              >
                <div
                  className={`relative flex h-[116px] w-full items-center justify-center rounded-[14px] ${headerBg}`}
                >
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-medium text-body shadow-2xs">
                    {listing.campus}
                  </span>
                  {listing.isMine && (
                    <span className="absolute right-2.5 top-2.5 rounded-full bg-plug-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                      Yours
                    </span>
                  )}
                  <div className="transition-transform duration-200 group-hover:scale-110">
                    <CategoryIcon category={listing.category} title={listing.title} />
                  </div>
                </div>

                <span className="mt-3 text-[11px] font-semibold text-plug-600">
                  {listing.category}
                </span>
                <h3 className="mt-0.5 line-clamp-2 min-h-[40px] font-display text-[14.5px] font-bold leading-snug text-ink group-hover:text-plug-700">
                  {listing.title}
                </h3>

                <div className="mt-3 flex items-end justify-between border-t border-border/70 pt-2.5">
                  <div>
                    <p className="text-[13.5px] font-bold text-ink">
                      {formatUsdc(listing.priceUsdc)}
                    </p>
                    <p className="text-[11px] text-muted">
                      {formatNgnFromUsdc(listing.priceUsdc)}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#f3f5f9] px-2.5 py-1 text-[11px] font-medium text-muted">
                    {listing.sellerHandle}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-border bg-white px-6 py-12 text-center">
          <p className="font-display text-base font-bold text-ink">No matching campus listings</p>
          <p className="mt-1 max-w-sm text-xs text-muted">
            Try clearing your filters or post a new item or service for FUTMinna students.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All')
                setCampusFilter('All')
                setSearchQuery('')
              }}
              className="h-9 cursor-pointer rounded-full border border-border-strong bg-white px-4 text-xs font-semibold text-body hover:bg-surface"
            >
              Clear filters
            </button>
            <button
              type="button"
              onClick={onOpenNewListing}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-plug-600 px-4 text-xs font-semibold text-white hover:bg-plug-700"
            >
              <Plus size={14} />
              New Listing
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
