import { Menu, Plus, Search, Wifi, WifiOff, X } from 'lucide-react'
import { useWallet } from '@/lib/wallet'
import { useDashboard } from '../store'
import { formatShortName, getInitials, shortenAddress } from '../utils'

interface TopBarProps {
  onOpenNewListing: () => void
  onOpenMobileMenu: () => void
  onOpenWalletModal: () => void
}

export function TopBar({ onOpenNewListing, onOpenMobileMenu, onOpenWalletModal }: TopBarProps) {
  const { searchQuery, setSearchQuery, isOnline, profile } = useDashboard()
  const wallet = useWallet()

  const walletLabel = wallet.connected ? shortenAddress(wallet.address, 4) : 'Connect wallet'

  return (
    <header className="h-[68px] border-b border-border bg-white/95 backdrop-blur px-4 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
      {/* Left: Mobile hamburger + Global search */}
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
            placeholder="Search listings, services, sellers..."
            aria-label="Search listings, services, sellers"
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

      {/* Right: New Listing + Network status + User/Wallet pill */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenNewListing}
          className="bg-plug-600 hover:bg-plug-700 text-white rounded-full h-10 px-3.5 sm:px-4 text-sm font-semibold shadow-button inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="size-4" strokeWidth={2.5} />
          <span className="hidden sm:inline">New Listing</span>
          <span className="sm:hidden">List</span>
        </button>

        {/* Real online/offline network status badge */}
        <span
          aria-live="polite"
          title={isOnline ? 'Connected to network' : 'Offline mode — sign & queue relay QRs'}
          className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-xs font-semibold transition-colors ${
            isOnline
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-700'
              : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}
        >
          {isOnline ? (
            <Wifi className="size-3.5 text-emerald-600 shrink-0" />
          ) : (
            <WifiOff className="size-3.5 text-amber-600 shrink-0" />
          )}
          <span className="hidden sm:inline">{isOnline ? 'Online' : 'Offline'}</span>
        </span>

        {/* User / Wallet pill */}
        <button
          type="button"
          onClick={onOpenWalletModal}
          title={
            wallet.connected
              ? `Connected: ${wallet.address} — Manage wallet`
              : 'Connect Solana Devnet wallet'
          }
          className="flex items-center gap-2.5 pl-1 pr-1 sm:pr-3 py-1 rounded-full hover:bg-surface border border-border/80 bg-white transition-colors cursor-pointer"
        >
          <span className="relative bg-[#0b1936] text-white size-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0">
            {getInitials(profile.fullName)}
            <span
              aria-hidden="true"
              className={`absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-white ${
                wallet.connected ? 'bg-emerald-500' : 'bg-slate-300'
              }`}
            />
          </span>
          <span className="hidden md:flex flex-col text-left leading-tight">
            <span className="text-[13px] font-semibold text-ink">
              {formatShortName(profile.fullName)}
            </span>
            <span
              className={`text-[11px] ${
                wallet.connected ? 'font-mono text-muted' : 'font-medium text-plug-600'
              }`}
            >
              {walletLabel}
            </span>
          </span>
        </button>
      </div>
    </header>
  )
}
