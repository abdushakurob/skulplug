import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Store, Wallet, WifiOff } from 'lucide-react'
import { useAuth } from '@/lib/AuthContext'
import { useWallet } from '@/lib/wallet'
import { DashboardProvider, useDashboard } from '@/features/dashboard/store'
import type { Listing } from '@/features/dashboard/types'
import { Sidebar } from '@/features/dashboard/components/Sidebar'
import { TopBar } from '@/features/dashboard/components/TopBar'
import { WalletHeroCard } from '@/features/dashboard/components/WalletHeroCard'
import { RightRail } from '@/features/dashboard/components/RightRail'
import { ActiveEscrowCard } from '@/features/dashboard/components/ActiveEscrowCard'
import { MarketplaceGrid } from '@/features/dashboard/components/MarketplaceGrid'
import { BusinessCounterPanel } from '@/features/dashboard/components/BusinessCounterPanel'
import { NewListingModal } from '@/features/dashboard/components/NewListingModal'
import { WalletConnectModal } from '@/features/dashboard/components/WalletConnectModal'
import {
  ListingDetailModal,
  RequestPaymentModal,
  ScanQrModal,
  SendPaymentModal,
} from '@/features/dashboard/components/PaymentActionModals'
import { ToastStack } from '@/features/dashboard/components/ToastStack'
import { EscrowPaymentsView } from '@/features/dashboard/views/EscrowPaymentsView'
import { SplitBillsView } from '@/features/dashboard/views/SplitBillsView'
import { OfflinePayView } from '@/features/dashboard/views/OfflinePayView'
import { SettingsView } from '@/features/dashboard/views/SettingsView'
import './dashboard.css'

function DashboardShell() {
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const wallet = useWallet()
  const {
    activeTab,
    setActiveTab,
    profile,
    businessMode,
    isOfflineSimulated,
  } = useDashboard()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [newListingOpen, setNewListingOpen] = useState(false)
  const [walletModalOpen, setWalletModalOpen] = useState(false)
  const [sendModalOpen, setSendModalOpen] = useState(false)
  const [scanQrOpen, setScanQrOpen] = useState(false)
  const [requestModalOpen, setRequestModalOpen] = useState(false)
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null)

  const firstName = profile.fullName.trim().split(/\s+/)[0] || 'Ibrahim'

  const handleSignOut = async () => {
    await signOut()
    navigate('/signin', { replace: true })
  }

  return (
    <div className="skulplug-dashboard flex min-h-screen bg-[#f6f8fc] text-ink">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSignOut={handleSignOut}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          onOpenNewListing={() => setNewListingOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenWalletModal={() => setWalletModalOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {/* Greeting & Live Status Row */}
          {activeTab === 'overview' && (
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h1 className="font-display text-[26px] font-bold tracking-[-0.03em] text-ink sm:text-[30px]">
                  Welcome back, {firstName}
                </h1>
                <p className="mt-0.5 text-sm text-muted">
                  Solana Devnet • Instant campus escrow &amp; offline QR settlement active.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isOfflineSimulated && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                    <WifiOff size={13} />
                    Offline Mode
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setWalletModalOpen(true)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    businessMode
                      ? 'border-plug-200 bg-[#fff3ef] text-plug-700 hover:bg-plug-100'
                      : wallet.connected
                        ? 'border-emerald-200 bg-emerald-50/90 text-emerald-700 hover:bg-emerald-100/70'
                        : 'border-border bg-white text-body hover:border-plug-200 hover:text-plug-700'
                  }`}
                >
                  <span
                    className={`size-2 rounded-full ${
                      businessMode
                        ? 'bg-plug-600'
                        : wallet.connected
                          ? 'bg-emerald-500'
                          : 'bg-amber-500'
                    }`}
                  />
                  {businessMode ? (
                    <>
                      <Store size={13} />
                      Campus Business View • Counter QR Ready
                    </>
                  ) : wallet.connected ? (
                    'Student Account • Devnet Connected'
                  ) : (
                    <>
                      <Wallet size={13} />
                      Student Account • Connect Devnet Wallet
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_350px]">
              <div className="flex min-w-0 flex-col gap-6">
                <WalletHeroCard
                  onOpenWalletModal={() => setWalletModalOpen(true)}
                  onOpenSend={() => setSendModalOpen(true)}
                  onOpenScanQr={() => setScanQrOpen(true)}
                  onOpenRequest={() => setRequestModalOpen(true)}
                  onOpenSplit={() => setActiveTab('split-bills')}
                />

                {businessMode && <BusinessCounterPanel />}

                <ActiveEscrowCard onViewAll={() => setActiveTab('escrow')} />

                <MarketplaceGrid
                  mode="all"
                  onSelectListing={(listing) => setSelectedListing(listing)}
                  onOpenNewListing={() => setNewListingOpen(true)}
                />
              </div>

              <RightRail onOpenWalletModal={() => setWalletModalOpen(true)} />
            </div>
          )}

          {/* MARKETPLACE TAB */}
          {activeTab === 'marketplace' && (
            <div className="flex flex-col gap-6">
              {businessMode && <BusinessCounterPanel />}
              <MarketplaceGrid
                mode="all"
                onSelectListing={(listing) => setSelectedListing(listing)}
                onOpenNewListing={() => setNewListingOpen(true)}
              />
            </div>
          )}

          {/* SERVICES TAB */}
          {activeTab === 'services' && (
            <MarketplaceGrid
              mode="services"
              onSelectListing={(listing) => setSelectedListing(listing)}
              onOpenNewListing={() => setNewListingOpen(true)}
            />
          )}

          {/* PAYMENTS & ESCROW TAB */}
          {activeTab === 'escrow' && (
            <EscrowPaymentsView
              onOpenSend={() => setSendModalOpen(true)}
              onOpenRequest={() => setRequestModalOpen(true)}
            />
          )}

          {/* SPLIT BILLS TAB */}
          {activeTab === 'split-bills' && <SplitBillsView />}

          {/* OFFLINE PAY TAB */}
          {activeTab === 'offline-pay' && (
            <OfflinePayView onOpenScanQr={() => setScanQrOpen(true)} />
          )}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <SettingsView onOpenWalletModal={() => setWalletModalOpen(true)} />
          )}
        </main>
      </div>

      {/* Interactive Modals */}
      <NewListingModal open={newListingOpen} onClose={() => setNewListingOpen(false)} />
      <WalletConnectModal open={walletModalOpen} onClose={() => setWalletModalOpen(false)} />
      <SendPaymentModal open={sendModalOpen} onClose={() => setSendModalOpen(false)} />
      <ScanQrModal open={scanQrOpen} onClose={() => setScanQrOpen(false)} />
      <RequestPaymentModal open={requestModalOpen} onClose={() => setRequestModalOpen(false)} />
      <ListingDetailModal listing={selectedListing} onClose={() => setSelectedListing(null)} />
      <ToastStack />
    </div>
  )
}

export default function DashboardPage() {
  return (
    <DashboardProvider>
      <DashboardShell />
    </DashboardProvider>
  )
}
