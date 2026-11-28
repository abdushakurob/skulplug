import { useEffect } from 'react'
import {
  Briefcase,
  LayoutGrid,
  LogOut,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Split,
  Store,
  X,
  type LucideIcon,
} from 'lucide-react'
import { SkulPlugMark } from '@/components/layout/SkulPlugMark'
import { useDashboard } from '../store'
import type { DashboardTab } from '../types'

interface SidebarProps {
  mobileOpen: boolean
  onCloseMobile: () => void
  onSignOut: () => void
}

interface NavItem {
  id: DashboardTab
  label: string
  icon: LucideIcon
}

const PRIMARY_NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'marketplace', label: 'Marketplace', icon: ShoppingBag },
  { id: 'services', label: 'Services', icon: Briefcase },
  { id: 'escrow', label: 'Payments & Escrow', icon: ShieldCheck },
  { id: 'split-bills', label: 'Split Bills', icon: Split },
  { id: 'offline-pay', label: 'Offline Relay', icon: RefreshCw },
]

export function Sidebar({ mobileOpen, onCloseMobile, onSignOut }: SidebarProps) {
  const { activeTab, setActiveTab, profile, toggleBusinessMode, pendingOfflineCount } =
    useDashboard()

  useEffect(() => {
    if (!mobileOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileOpen, onCloseMobile])

  const handleSelectTab = (tab: DashboardTab) => {
    setActiveTab(tab)
    onCloseMobile()
  }

  const handleSignOutClick = () => {
    onCloseMobile()
    onSignOut()
  }

  const renderSidebarContent = (showCloseButton: boolean) => (
    <>
      <div className="flex flex-col gap-6 p-5">
        {/* Brand header */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleSelectTab('overview')}
            className="flex items-center gap-3 text-left focus:outline-none group cursor-pointer"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[11px] bg-white shadow-tile ring-1 ring-border/70 transition-transform group-hover:scale-[1.03]">
              <SkulPlugMark className="h-7 w-8" />
            </span>
            <span className="flex flex-col min-w-0">
              <span className="font-display text-[19px] font-bold leading-none tracking-[-0.02em]">
                <span className="text-navy-900">Skul</span>
                <span className="text-plug-600">Plug</span>
              </span>
              <span className="text-[10px] font-semibold tracking-[0.08em] text-muted mt-1 uppercase">
                {profile.businessMode ? 'CAMPUS BUSINESS' : 'STUDENT VIEW'}
              </span>
            </span>
          </button>

          {showCloseButton && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="size-8 rounded-lg flex items-center justify-center text-muted hover:bg-surface hover:text-ink transition-colors cursor-pointer"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* Primary Navigation */}
        <nav aria-label="Dashboard navigation" className="flex flex-col gap-1">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            const showOfflineBadge = item.id === 'offline-pay' && pendingOfflineCount > 0

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#fff2ec] text-plug-600 font-semibold'
                    : 'text-muted hover:bg-surface hover:text-ink font-medium'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`size-[18px] shrink-0 ${isActive ? 'text-plug-600' : 'text-muted/90'}`}
                    strokeWidth={isActive ? 2.2 : 1.9}
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                {showOfflineBadge && (
                  <span className="bg-[#fef3c7] text-[#b45309] text-[11px] font-bold px-2 py-0.5 rounded-full leading-tight shrink-0 tabular-nums">
                    {pendingOfflineCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Bottom section */}
      <div className="p-4 pt-2 flex flex-col gap-3">
        {/* Dark Navy Business Mode Toggle Card */}
        <button
          type="button"
          role="switch"
          aria-checked={profile.businessMode}
          onClick={() => void toggleBusinessMode()}
          className="w-full text-left rounded-2xl bg-[#0b1936] p-3.5 text-white border border-white/10 hover:bg-[#102247] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-plug-500"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 min-w-0">
              <span className="size-7 rounded-lg bg-white/10 text-plug-on-dark flex items-center justify-center shrink-0">
                <Store className="size-4" />
              </span>
              <span className="text-[13px] font-semibold text-white truncate">Business Mode</span>
            </span>

            <span
              aria-hidden="true"
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                profile.businessMode ? 'bg-plug-600' : 'bg-white/25'
              }`}
            >
              <span
                className={`inline-block size-3.5 rounded-full bg-white shadow-sm transition-transform ${
                  profile.businessMode ? 'translate-x-[19px]' : 'translate-x-[3px]'
                }`}
              />
            </span>
          </div>

          <p className="mt-2.5 text-[11.5px] leading-relaxed text-white/70">
            Accept QR payments &amp; manage campus counter orders.
          </p>
        </button>

        {/* Footer links */}
        <div className="pt-1 border-t border-border/80 flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => handleSelectTab('settings')}
            aria-current={activeTab === 'settings' ? 'page' : undefined}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[#fff2ec] text-plug-600 font-semibold'
                : 'text-muted hover:bg-surface hover:text-ink font-medium'
            }`}
          >
            <Settings
              className={`size-[17px] shrink-0 ${
                activeTab === 'settings' ? 'text-plug-600' : 'text-muted/90'
              }`}
            />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={handleSignOutClick}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-muted hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
          >
            <LogOut className="size-[17px] shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </>
  )

  return (
    <>
      {/* Desktop fixed left sidebar */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen w-[244px] shrink-0 border-r border-border bg-white flex-col justify-between overflow-y-auto">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            onClick={onCloseMobile}
            aria-hidden="true"
            className="fixed inset-0 bg-ink/45 backdrop-blur-[2px] transition-opacity"
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] h-full bg-white border-r border-border flex flex-col justify-between shadow-panel overflow-y-auto">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
