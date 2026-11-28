import { lazy, Suspense, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Store, Wallet, WifiOff } from 'lucide-react'
import { motion } from 'motion/react'
import { LoadingScreen } from '@/components/layout/LoadingScreen'
import { defaultMotionTransition } from '@/lib/motion'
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
  FundWalletModal,
  ListingDetailModal,
  ReceivePaymentModal,
  RelayModal,
  SendPaymentModal,
} from '@/features/dashboard/components/PaymentActionModals'
import { ToastStack } from '@/features/dashboard/components/ToastStack'
import './dashboard.css'

const EscrowPaymentsView = lazy(() =>
  import('@/features/dashboard/views/EscrowPaymentsView').then((m) => ({
    default: m.EscrowPaymentsView,
  })),
)
const SplitBillsView = lazy(() =>
  import('@/features/dashboard/views/SplitBillsView').then((m) => ({
    default: m.SplitBillsView,
  })),
)
const OfflinePayView = lazy(() =>
  import('@/features/dashboard/views/OfflinePayView').then((m) => ({
    default: m.OfflinePayView,
  })),
)
const SettingsView = lazy(() =>
  import('@/features/dashboard/views/SettingsView').then((m) => ({
    default: m.SettingsView,
  })),
)

function DashboardShell() {
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const wallet = useWallet()
  const { activeTab, setActiveTab, profile, isOnline } = useDashboard()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [newListingOpen, setNewListingOpen] = useState(false)
  const [walletModalOpen, setWalletModalOpen] = useState(false)
  const [fundModalOpen, setFundModalOpen] = useState(false)
  const [sendModalOpen, setSendModalOpen] = useState(false)
  const [receiveModalOpen, setReceiveModalOpen] = useState(false)
  const [relayModalOpen, setRelayModalOpen] = useState(false)
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null)

  const firstName = profile.fullName.trim().split(/\s+/)[0] || 'there'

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
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={defaultMotionTransition}
          >
          {activeTab === 'overview' && (
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h1 className="font-display text-[26px] font-bold tracking-[-0.03em] text-ink sm:text-[30px]">
                  Welcome back, {firstName}
                </h1>
                <p className="mt-0.5 text-sm text-muted">
                  Solana Devnet • Campus commerce, escrow, and peer-to-peer offline QR relay.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!isOnline && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                    <WifiOff size={13} />
                    Offline • Cached Balances
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setWalletModalOpen(true)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    profile.businessMode
                      ? 'border-plug-200 bg-[#fff3ef] text-plug-700 hover:bg-plug-100'
                      : wallet.connected
                        ? 'border-emerald-200 bg-emerald-50/90 text-emerald-700 hover:bg-emerald-100/70'
                        : 'border-border bg-white text-body hover:border-plug-200 hover:text-plug-700'
                  }`}
                >
                  <span
                    className={`size-2 rounded-full ${
                      profile.businessMode
                        ? 'bg-plug-600'
                        : wallet.connected
                          ? 'bg-emerald-500'
                          : 'bg-amber-500'
                    }`}
                  />
                  {profile.businessMode ? (
                    <>
                      <Store size={13} />
                      Campus Business • Counter QR Ready
                    </>
                  ) : wallet.connected ? (
                    `${wallet.walletName} • Devnet Connected`
                  ) : (
                    <>
                      <Wallet size={13} />
                      Connect Devnet Wallet
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_350px]">
              <div className="flex min-w-0 flex-col gap-6">
                <WalletHeroCard
                  onOpenWalletModal={() => setWalletModalOpen(true)}
                  onOpenFund={() => setFundModalOpen(true)}
                  onOpenSend={() => setSendModalOpen(true)}
                  onOpenReceive={() => setReceiveModalOpen(true)}
                  onOpenRelay={() => setRelayModalOpen(true)}
                />

                {profile.businessMode && <BusinessCounterPanel />}

                <ActiveEscrowCard onViewAll={() => setActiveTab('escrow')} />

                <MarketplaceGrid
                  mode="all"
                  onSelectListing={(listing) => setSelectedListing(listing)}
                  onOpenNewListing={() => setNewListingOpen(true)}
                />
              </div>

              <RightRail
                onOpenWalletModal={() => setWalletModalOpen(true)}
                onOpenRelay={() => setRelayModalOpen(true)}
              />
            </div>
          )}

          {activeTab === 'marketplace' && (
            <div className="flex flex-col gap-6">
              {profile.businessMode && <BusinessCounterPanel />}
              <MarketplaceGrid
                mode="all"
                onSelectListing={(listing) => setSelectedListing(listing)}
                onOpenNewListing={() => setNewListingOpen(true)}
              />
            </div>
          )}

          {activeTab === 'services' && (
            <MarketplaceGrid
              mode="services"
              onSelectListing={(listing) => setSelectedListing(listing)}
              onOpenNewListing={() => setNewListingOpen(true)}
            />
          )}

          <Suspense fallback={<LoadingScreen fullScreen={false} message="Loading view..." />}>
            {activeTab === 'escrow' && (
              <EscrowPaymentsView
                onOpenSend={() => setSendModalOpen(true)}
                onOpenReceive={() => setReceiveModalOpen(true)}
              />
            )}

            {activeTab === 'split-bills' && <SplitBillsView />}

            {activeTab === 'offline-pay' && <OfflinePayView />}

            {activeTab === 'settings' && (
              <SettingsView onOpenWalletModal={() => setWalletModalOpen(true)} />
            )}
          </Suspense>
          </motion.div>
        </main>
      </div>

      <NewListingModal open={newListingOpen} onClose={() => setNewListingOpen(false)} />
      <WalletConnectModal open={walletModalOpen} onClose={() => setWalletModalOpen(false)} />
      <FundWalletModal open={fundModalOpen} onClose={() => setFundModalOpen(false)} />
      <SendPaymentModal open={sendModalOpen} onClose={() => setSendModalOpen(false)} />
      <ReceivePaymentModal open={receiveModalOpen} onClose={() => setReceiveModalOpen(false)} />
      <RelayModal open={relayModalOpen} onClose={() => setRelayModalOpen(false)} />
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
