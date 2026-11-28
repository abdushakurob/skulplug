import { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck, Menu, Plus, Search, X } from 'lucide-react'
import { useWallet } from '@/lib/wallet'
import { useDashboard } from '../store'
import { formatShortName, getInitials, shortenAddress } from '../utils'

interface TopBarProps {
  onOpenNewListing: () => void
  onOpenMobileMenu: () => void
  onOpenWalletModal: () => void
}

const TONE_DOT: Record<'success' | 'warning' | 'info', string> = {
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  info: 'bg-blue-500',
}

export function TopBar({ onOpenNewListing, onOpenMobileMenu, onOpenWalletModal }: TopBarProps) {
  const {
    searchQuery,
    setSearchQuery,
    notifications,
    unreadNotifications,
    markAllNotificationsRead,
    profile,
  } = useDashboard()
  const wallet = useWallet()

  const [notifOpen, setNotifOpen] = useState(false)
  const notifContainerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!notifOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(event.target as Node)
      ) {
        setNotifOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [notifOpen])

  const subtitleText = wallet.connected
    ? `${profile.university} • ${shortenAddress(wallet.address, 3)}`
    : `${profile.university} • ${profile.campusShort}`

  return (
    <header className="h-[70px] bg-white/95 backdrop-blur border-b border-border px-4 lg:px-8 flex items-center justify-between gap-3 sm:gap-4 sticky top-0 z-30">
      {/* Left: Mobile menu toggle + Search input */}
      <div className="flex items-center gap-3 flex-1 min-w-0 max-w-[460px]">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden size-10 rounded-xl border border-border bg-white text-ink flex items-center justify-center hover:bg-surface transition-colors shrink-0 cursor-pointer"
        >
          <Menu className="size-5" />
        </button>

        <div className="relative flex-1 min-w-0">
          <Search
            className="size-4 text-muted/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search textbooks, dorm gear, tutors..."
            aria-label="Search textbooks, dorm gear, tutors"
            className="w-full h-10 pl-10 pr-9 rounded-full bg-[#f5f7fb] border border-border/80 text-sm text-ink placeholder:text-muted/75 focus:outline-none focus:bg-white focus:border-plug-500/60 focus:ring-2 focus:ring-plug-500/15 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 size-6 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-border/60 transition-colors cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenNewListing}
          className="bg-plug-600 hover:bg-plug-700 text-white rounded-full h-10 px-3.5 sm:px-4 text-sm font-semibold shadow-button inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="size-4" strokeWidth={2.5} />
          <span className="hidden sm:inline">New Listing</span>
          <span className="sm:hidden">List</span>
        </button>

        {/* Notifications popover */}
        <div className="relative" ref={notifContainerRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label={`Notifications${unreadNotifications > 0 ? ` (${unreadNotifications} unread)` : ''}`}
            aria-expanded={notifOpen}
            className="relative size-10 rounded-full border border-border/90 bg-white hover:bg-surface text-ink flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell className="size-[18px]" />
            {unreadNotifications > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-2 right-2 size-2 rounded-full bg-plug-600 ring-2 ring-white"
              />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2.5 w-[320px] sm:w-[356px] max-w-[calc(100vw-2rem)] rounded-2xl bg-white border border-border shadow-panel overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold text-ink">Notifications</span>
                  {unreadNotifications > 0 && (
                    <span className="bg-[#fff2ec] text-plug-600 text-[11px] font-bold px-2 py-0.5 rounded-full">
                      {unreadNotifications} new
                    </span>
                  )}
                </div>

                {unreadNotifications > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-plug-600 hover:text-plug-700 cursor-pointer"
                  >
                    <CheckCheck className="size-3.5" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              <div className="max-h-[340px] overflow-y-auto divide-y divide-border/70">
                {notifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-xs text-muted">
                    You&apos;re all caught up on campus alerts.
                  </p>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`px-4 py-3 flex items-start gap-3 transition-colors ${
                        item.read ? 'bg-white' : 'bg-[#fffaf7]'
                      }`}
                    >
                      <span
                        className={`mt-1.5 size-2 rounded-full shrink-0 ${TONE_DOT[item.tone]}`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[13px] font-semibold text-ink leading-snug">
                            {item.title}
                          </p>
                          <span className="text-[11px] text-muted shrink-0">{item.time}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-muted leading-relaxed">{item.detail}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User profile / wallet pill */}
        <button
          type="button"
          onClick={onOpenWalletModal}
          title={
            wallet.connected
              ? `Connected: ${wallet.address} — Manage wallet`
              : 'Connect or manage Solana Devnet wallet'
          }
          className="flex items-center gap-2.5 pl-1 pr-1 sm:pr-3 py-1 rounded-full hover:bg-surface border border-transparent hover:border-border/80 transition-colors cursor-pointer"
        >
          <span className="relative bg-[#0b1936] text-white size-9 rounded-full text-xs font-bold flex items-center justify-center shrink-0">
            {getInitials(profile.fullName)}
            {wallet.connected && (
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
              />
            )}
          </span>
          <span className="hidden md:flex flex-col text-left leading-tight">
            <span className="text-[13px] font-semibold text-ink">
              {formatShortName(profile.fullName)}
            </span>
            <span className="text-[11px] text-muted">{subtitleText}</span>
          </span>
        </button>
      </div>
    </header>
  )
}
