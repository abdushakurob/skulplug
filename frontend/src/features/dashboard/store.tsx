import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useAuth } from '@/lib/AuthContext'
import { supabase } from '@/lib/useAuth'
import { useWallet } from '@/lib/wallet'
import type {
  BusinessOrder,
  CampusLocation,
  DashboardTab,
  EscrowItem,
  Listing,
  ListingCategory,
  OfflinePaymentItem,
  SplitBill,
  ToastMessage,
  UserProfile,
} from './types'
import { explorerTxUrl, isValidSolanaAddress } from './utils'

const LOCAL_CACHE_PREFIX = 'skulplug_real_user_data_v1_'

interface LocalFallbackData {
  listings: Listing[]
  escrows: EscrowItem[]
  splitBills: SplitBill[]
  offlinePayments: OfflinePaymentItem[]
  businessOrders: BusinessOrder[]
}

const EMPTY_DATA: LocalFallbackData = {
  listings: [],
  escrows: [],
  splitBills: [],
  offlinePayments: [],
  businessOrders: [],
}

function readLocalCache(userId: string): LocalFallbackData {
  try {
    const raw = localStorage.getItem(LOCAL_CACHE_PREFIX + userId)
    if (!raw) return EMPTY_DATA
    const parsed = JSON.parse(raw) as Partial<LocalFallbackData>
    return {
      listings: Array.isArray(parsed.listings) ? parsed.listings : [],
      escrows: Array.isArray(parsed.escrows) ? parsed.escrows : [],
      splitBills: Array.isArray(parsed.splitBills) ? parsed.splitBills : [],
      offlinePayments: Array.isArray(parsed.offlinePayments) ? parsed.offlinePayments : [],
      businessOrders: Array.isArray(parsed.businessOrders) ? parsed.businessOrders : [],
    }
  } catch {
    return EMPTY_DATA
  }
}

function writeLocalCache(userId: string, data: LocalFallbackData) {
  try {
    localStorage.setItem(LOCAL_CACHE_PREFIX + userId, JSON.stringify(data))
  } catch {
    // Ignore storage errors
  }
}

function deriveProfileFromUser(
  user: {
    email?: string
    user_metadata?: Record<string, unknown>
  } | null,
): UserProfile {
  const meta = user?.user_metadata ?? {}
  const fallbackName = user?.email
    ? user.email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase())
    : ''
  const fullName = String(meta.full_name || meta.name || fallbackName || 'Campus User')
  const rawHandle = String(
    meta.handle ||
      fullName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '')
        .slice(0, 16) ||
      'student',
  )
  return {
    fullName,
    handle: rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`,
    university: String(meta.university || 'FUTMinna'),
    campus: (meta.campus === 'Bosso' ? 'Bosso' : 'Gidan Kwano') as CampusLocation,
    department: String(meta.department || ''),
    businessMode: Boolean(meta.business_mode),
    offlineReserveSol: typeof meta.offline_reserve_sol === 'number' ? meta.offline_reserve_sol : 0.5,
  }
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    Boolean(error.message?.toLowerCase().includes('could not find the table')) ||
    Boolean(error.message?.toLowerCase().includes('does not exist'))
  )
}

interface DashboardContextValue {
  activeTab: DashboardTab
  setActiveTab: (tab: DashboardTab) => void
  searchQuery: string
  setSearchQuery: (q: string) => void
  loadingData: boolean
  supabaseTablesReady: boolean
  isOnline: boolean
  profile: UserProfile
  listings: Listing[]
  escrows: EscrowItem[]
  splitBills: SplitBill[]
  offlinePayments: OfflinePaymentItem[]
  businessOrders: BusinessOrder[]
  pendingOfflineCount: number
  queuedOfflineTotalSol: number
  toasts: ToastMessage[]
  dismissToast: (id: string) => void
  pushToast: (
    title: string,
    description?: string,
    tone?: ToastMessage['tone'],
    explorerUrl?: string,
  ) => void
  reloadData: () => Promise<void>
  publishListing: (input: {
    title: string
    category: ListingCategory
    campus: CampusLocation
    priceSol: number
    description: string
  }) => Promise<boolean>
  deleteListing: (id: string) => Promise<void>
  buyListingWithEscrow: (listing: Listing) => Promise<boolean>
  createCustomEscrow: (input: {
    title: string
    sellerHandle: string
    sellerWallet: string
    amountSol: number
    campus: CampusLocation
  }) => Promise<boolean>
  confirmEscrowPickup: (escrowId: string) => Promise<void>
  cancelEscrow: (escrowId: string) => Promise<void>
  disputeEscrow: (escrowId: string) => Promise<void>
  queueOfflinePayment: (input: {
    recipientWallet: string
    merchant: string
    location: string
    amountSol: number
    memo: string
  }) => Promise<OfflinePaymentItem | null>
  settleOfflinePayment: (id: string) => Promise<boolean>
  settleAllOfflinePayments: () => Promise<void>
  removeOfflinePayment: (id: string) => Promise<void>
  createSplitBill: (input: {
    title: string
    category: string
    totalSol: number
    participantHandles: string[]
  }) => Promise<boolean>
  payMySplitShare: (billId: string) => Promise<boolean>
  markParticipantPaid: (billId: string, participantId: string) => Promise<void>
  settleSplitBill: (billId: string) => Promise<void>
  createBusinessOrder: (input: {
    itemSummary: string
    amountSol: number
    customerHandle: string
    channel: 'Counter QR' | 'Offline QR'
    txSignature?: string
  }) => Promise<void>
  fulfillBusinessOrder: (orderId: string) => Promise<void>
  toggleBusinessMode: () => Promise<void>
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>
}

const DashboardContext = createContext<DashboardContextValue | null>(null)

export function DashboardProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const wallet = useWallet()

  const userId = user?.id ?? ''
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview')
  const [searchQuery, setSearchQuery] = useState('')
  const [loadingData, setLoadingData] = useState(true)
  const [supabaseTablesReady, setSupabaseTablesReady] = useState(false)
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  )

  const [profile, setProfile] = useState<UserProfile>(() => deriveProfileFromUser(user))
  const [listings, setListings] = useState<Listing[]>([])
  const [escrows, setEscrows] = useState<EscrowItem[]>([])
  const [splitBills, setSplitBills] = useState<SplitBill[]>([])
  const [offlinePayments, setOfflinePayments] = useState<OfflinePaymentItem[]>([])
  const [businessOrders, setBusinessOrders] = useState<BusinessOrder[]>([])
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const pushToast = useCallback(
    (
      title: string,
      description?: string,
      tone: ToastMessage['tone'] = 'success',
      explorerUrl?: string,
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone, explorerUrl }])
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 5000)
    },
    [],
  )

  // Real browser online/offline detection
  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true)
      pushToast('Back online', 'You can now settle any queued offline QR payments on Solana Devnet.', 'info')
    }
    const onOffline = () => {
      setIsOnline(false)
      pushToast(
        'Offline mode detected',
        'You can still sign and queue Offline QR payment vouchers.',
        'info',
      )
    }
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [pushToast])

  // Keep profile synced when Supabase user changes
  useEffect(() => {
    setProfile(deriveProfileFromUser(user))
  }, [user])

  // Persist connected wallet address in Supabase user_metadata so it follows the user
  useEffect(() => {
    if (!user || !wallet.address) return
    if (user.user_metadata?.wallet_address === wallet.address) return
    void supabase.auth.updateUser({ data: { wallet_address: wallet.address } }).catch(() => undefined)
  }, [user, wallet.address])

  const persistLocal = useCallback(
    (next: Partial<LocalFallbackData>) => {
      if (!userId) return
      const merged: LocalFallbackData = {
        listings: next.listings ?? listings,
        escrows: next.escrows ?? escrows,
        splitBills: next.splitBills ?? splitBills,
        offlinePayments: next.offlinePayments ?? offlinePayments,
        businessOrders: next.businessOrders ?? businessOrders,
      }
      writeLocalCache(userId, merged)
    },
    [userId, listings, escrows, splitBills, offlinePayments, businessOrders],
  )

  const reloadData = useCallback(async () => {
    if (!userId) {
      setLoadingData(false)
      return
    }
    setLoadingData(true)
    const cached = readLocalCache(userId)

    if (!navigator.onLine) {
      setListings(cached.listings)
      setEscrows(cached.escrows)
      setSplitBills(cached.splitBills)
      setOfflinePayments(cached.offlinePayments)
      setBusinessOrders(cached.businessOrders)
      setLoadingData(false)
      return
    }

    try {
      const [lRes, eRes, sRes, oRes, bRes] = await Promise.all([
        supabase.from('listings').select('*').order('created_at', { ascending: false }),
        supabase.from('escrows').select('*').eq('buyer_id', userId).order('created_at', { ascending: false }),
        supabase.from('split_bills').select('*').eq('creator_id', userId).order('created_at', { ascending: false }),
        supabase.from('offline_payments').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
        supabase.from('business_orders').select('*').eq('merchant_id', userId).order('created_at', { ascending: false }),
      ])

      const missing =
        isMissingTableError(lRes.error) ||
        isMissingTableError(eRes.error) ||
        isMissingTableError(sRes.error) ||
        isMissingTableError(oRes.error) ||
        isMissingTableError(bRes.error)

      if (missing) {
        setSupabaseTablesReady(false)
        setListings(cached.listings)
        setEscrows(cached.escrows)
        setSplitBills(cached.splitBills)
        setOfflinePayments(cached.offlinePayments)
        setBusinessOrders(cached.businessOrders)
      } else {
        setSupabaseTablesReady(true)
        const mappedListings: Listing[] = (lRes.data ?? []).map((r) => ({
          id: String(r.id),
          sellerId: String(r.seller_id),
          title: String(r.title),
          category: r.category as ListingCategory,
          campus: r.campus as CampusLocation,
          priceSol: Number(r.price_sol),
          sellerHandle: String(r.seller_handle),
          sellerName: String(r.seller_name),
          sellerWallet: String(r.seller_wallet ?? ''),
          description: String(r.description ?? ''),
          isService: Boolean(r.is_service),
          isMine: String(r.seller_id) === userId,
          createdAt: String(r.created_at),
        }))
        const mappedEscrows: EscrowItem[] = (eRes.data ?? []).map((r) => ({
          id: String(r.id),
          listingId: r.listing_id ? String(r.listing_id) : undefined,
          title: String(r.title),
          amountSol: Number(r.amount_sol),
          sellerHandle: String(r.seller_handle),
          sellerWallet: String(r.seller_wallet ?? ''),
          buyerHandle: String(r.buyer_handle),
          buyerWallet: String(r.buyer_wallet ?? ''),
          campus: r.campus as CampusLocation,
          step: Number(r.step) as 1 | 2 | 3 | 4,
          status: r.status as EscrowItem['status'],
          txSignature: r.tx_signature ? String(r.tx_signature) : undefined,
          createdAt: String(r.created_at),
        }))
        const mappedSplits: SplitBill[] = (sRes.data ?? []).map((r) => ({
          id: String(r.id),
          title: String(r.title),
          category: String(r.category),
          totalSol: Number(r.total_sol),
          creatorHandle: String(r.creator_handle),
          creatorWallet: String(r.creator_wallet ?? ''),
          status: r.status as SplitBill['status'],
          participants: Array.isArray(r.participants) ? r.participants : [],
          createdAt: String(r.created_at),
        }))
        const mappedOffline: OfflinePaymentItem[] = (oRes.data ?? []).map((r) => ({
          id: String(r.id),
          payerWallet: String(r.payer_wallet),
          recipientWallet: String(r.recipient_wallet),
          merchant: String(r.merchant),
          location: String(r.location ?? ''),
          amountSol: Number(r.amount_sol),
          memo: String(r.memo ?? ''),
          voucherSignature: r.voucher_signature ? String(r.voucher_signature) : undefined,
          status: r.status as OfflinePaymentItem['status'],
          txSignature: r.tx_signature ? String(r.tx_signature) : undefined,
          createdAt: String(r.created_at),
        }))
        const mappedOrders: BusinessOrder[] = (bRes.data ?? []).map((r) => ({
          id: String(r.id),
          customerHandle: String(r.customer_handle ?? ''),
          itemSummary: String(r.item_summary),
          amountSol: Number(r.amount_sol),
          channel: r.channel as BusinessOrder['channel'],
          status: r.status as BusinessOrder['status'],
          txSignature: r.tx_signature ? String(r.tx_signature) : undefined,
          createdAt: String(r.created_at),
        }))

        setListings(mappedListings)
        setEscrows(mappedEscrows)
        setSplitBills(mappedSplits)
        setOfflinePayments(mappedOffline)
        setBusinessOrders(mappedOrders)
        writeLocalCache(userId, {
          listings: mappedListings,
          escrows: mappedEscrows,
          splitBills: mappedSplits,
          offlinePayments: mappedOffline,
          businessOrders: mappedOrders,
        })
      }
    } catch {
      setListings(cached.listings)
      setEscrows(cached.escrows)
      setSplitBills(cached.splitBills)
      setOfflinePayments(cached.offlinePayments)
      setBusinessOrders(cached.businessOrders)
    } finally {
      setLoadingData(false)
    }
  }, [userId])

  useEffect(() => {
    void reloadData()
  }, [reloadData])

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      const next = { ...profile, ...patch }
      setProfile(next)
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: next.fullName,
          handle: next.handle,
          university: next.university,
          campus: next.campus,
          department: next.department,
          business_mode: next.businessMode,
          offline_reserve_sol: next.offlineReserveSol,
          wallet_address: wallet.address || undefined,
        },
      })
      if (supabaseTablesReady && userId) {
        await supabase.from('profiles').upsert({
          id: userId,
          full_name: next.fullName,
          handle: next.handle,
          university: next.university,
          campus: next.campus,
          department: next.department,
          wallet_address: wallet.address || null,
          business_mode: next.businessMode,
          offline_reserve_sol: next.offlineReserveSol,
          updated_at: new Date().toISOString(),
        })
      }
      if (error) {
        pushToast('Profile saved locally', error.message, 'info')
      } else {
        pushToast('Profile saved to Supabase', 'Your campus profile has been updated.', 'success')
      }
    },
    [profile, wallet.address, supabaseTablesReady, userId, pushToast],
  )

  const toggleBusinessMode = useCallback(async () => {
    const nextMode = !profile.businessMode
    const nextProfile = { ...profile, businessMode: nextMode }
    setProfile(nextProfile)
    await supabase.auth
      .updateUser({ data: { business_mode: nextMode } })
      .catch(() => undefined)
    pushToast(
      nextMode ? 'Campus Business Mode enabled' : 'Switched to Student View',
      nextMode
        ? 'Counter QR billing and order tracking are now active.'
        : 'Back to your personal student account.',
      'info',
    )
  }, [profile, pushToast])

  const publishListing = useCallback(
    async (input: {
      title: string
      category: ListingCategory
      campus: CampusLocation
      priceSol: number
      description: string
    }): Promise<boolean> => {
      if (!userId) return false
      const isService = input.category === 'Tutoring' || input.category === 'Design gigs'
      const createdAt = new Date().toISOString()

      if (supabaseTablesReady && navigator.onLine) {
        const { data, error } = await supabase
          .from('listings')
          .insert({
            seller_id: userId,
            seller_handle: profile.handle,
            seller_name: profile.fullName,
            seller_wallet: wallet.address,
            title: input.title.trim(),
            category: input.category,
            campus: input.campus,
            price_sol: input.priceSol,
            description: input.description.trim(),
            is_service: isService,
          })
          .select()
          .single()

        if (!error && data) {
          const item: Listing = {
            id: String(data.id),
            sellerId: userId,
            title: String(data.title),
            category: data.category as ListingCategory,
            campus: data.campus as CampusLocation,
            priceSol: Number(data.price_sol),
            sellerHandle: String(data.seller_handle),
            sellerName: String(data.seller_name),
            sellerWallet: String(data.seller_wallet ?? ''),
            description: String(data.description ?? ''),
            isService: Boolean(data.is_service),
            isMine: true,
            createdAt: String(data.created_at),
          }
          const next = [item, ...listings]
          setListings(next)
          persistLocal({ listings: next })
          pushToast('Listing published to Supabase', `${item.title} is now live.`, 'success')
          return true
        }
      }

      const item: Listing = {
        id: crypto.randomUUID(),
        sellerId: userId,
        title: input.title.trim(),
        category: input.category,
        campus: input.campus,
        priceSol: input.priceSol,
        sellerHandle: profile.handle,
        sellerName: profile.fullName,
        sellerWallet: wallet.address,
        description: input.description.trim(),
        isService,
        isMine: true,
        createdAt,
      }
      const next = [item, ...listings]
      setListings(next)
      persistLocal({ listings: next })
      pushToast('Listing published', `${item.title} added to your campus marketplace.`, 'success')
      return true
    },
    [userId, supabaseTablesReady, profile.handle, profile.fullName, wallet.address, listings, persistLocal, pushToast],
  )

  const deleteListing = useCallback(
    async (id: string) => {
      if (supabaseTablesReady && navigator.onLine) {
        await supabase.from('listings').delete().eq('id', id)
      }
      const next = listings.filter((l) => l.id !== id)
      setListings(next)
      persistLocal({ listings: next })
      pushToast('Listing removed', 'Your listing has been deleted.', 'info')
    },
    [supabaseTablesReady, listings, persistLocal, pushToast],
  )

  const buyListingWithEscrow = useCallback(
    async (listing: Listing): Promise<boolean> => {
      if (!wallet.connected) {
        pushToast('Connect your Solana wallet first', 'You need a connected Devnet wallet to fund an escrow.', 'error')
        return false
      }
      let txSignature: string | undefined
      if (isValidSolanaAddress(listing.sellerWallet) && listing.sellerWallet !== wallet.address) {
        const res = await wallet.sendDevnetSol(listing.sellerWallet, listing.priceSol)
        if (!res.ok) {
          pushToast('Solana transaction failed', res.message, 'error')
          return false
        }
        txSignature = res.signature
      }

      const createdAt = new Date().toISOString()
      const newEscrow: EscrowItem = {
        id: crypto.randomUUID(),
        listingId: listing.id,
        title: listing.title,
        amountSol: listing.priceSol,
        sellerHandle: listing.sellerHandle,
        sellerWallet: listing.sellerWallet,
        buyerHandle: profile.handle,
        buyerWallet: wallet.address,
        campus: listing.campus,
        step: 3,
        status: 'active',
        txSignature,
        createdAt,
      }

      if (supabaseTablesReady && navigator.onLine && userId) {
        const { data } = await supabase
          .from('escrows')
          .insert({
            listing_id: listing.id,
            buyer_id: userId,
            buyer_handle: profile.handle,
            buyer_wallet: wallet.address,
            seller_handle: listing.sellerHandle,
            seller_wallet: listing.sellerWallet,
            title: listing.title,
            amount_sol: listing.priceSol,
            campus: listing.campus,
            step: 3,
            status: 'active',
            tx_signature: txSignature ?? null,
          })
          .select()
          .single()
        if (data?.id) newEscrow.id = String(data.id)
      }

      const next = [newEscrow, ...escrows]
      setEscrows(next)
      persistLocal({ escrows: next })
      pushToast(
        txSignature ? 'Escrow funded on Solana Devnet!' : 'Escrow order created',
        `${listing.title} (${listing.priceSol} SOL) is now in Escrow.`,
        'success',
        txSignature ? explorerTxUrl(txSignature) : undefined,
      )
      return true
    },
    [wallet, profile.handle, supabaseTablesReady, userId, escrows, persistLocal, pushToast],
  )

  const createCustomEscrow = useCallback(
    async (input: {
      title: string
      sellerHandle: string
      sellerWallet: string
      amountSol: number
      campus: CampusLocation
    }): Promise<boolean> => {
      if (!wallet.connected) {
        pushToast('Connect your Solana wallet first', 'A Devnet wallet is required to create an escrow.', 'error')
        return false
      }
      const seller = input.sellerHandle.startsWith('@')
        ? input.sellerHandle.trim()
        : `@${input.sellerHandle.trim()}`

      let txSignature: string | undefined
      if (input.sellerWallet.trim()) {
        if (!isValidSolanaAddress(input.sellerWallet)) {
          pushToast('Invalid seller Solana address', 'Enter a valid Devnet wallet address or leave blank.', 'error')
          return false
        }
        const res = await wallet.sendDevnetSol(input.sellerWallet.trim(), input.amountSol)
        if (!res.ok) {
          pushToast('Solana transfer failed', res.message, 'error')
          return false
        }
        txSignature = res.signature
      }

      const newEscrow: EscrowItem = {
        id: crypto.randomUUID(),
        title: input.title.trim(),
        amountSol: input.amountSol,
        sellerHandle: seller,
        sellerWallet: input.sellerWallet.trim(),
        buyerHandle: profile.handle,
        buyerWallet: wallet.address,
        campus: input.campus,
        step: 3,
        status: 'active',
        txSignature,
        createdAt: new Date().toISOString(),
      }

      if (supabaseTablesReady && navigator.onLine && userId) {
        const { data } = await supabase
          .from('escrows')
          .insert({
            buyer_id: userId,
            buyer_handle: profile.handle,
            buyer_wallet: wallet.address,
            seller_handle: seller,
            seller_wallet: input.sellerWallet.trim(),
            title: input.title.trim(),
            amount_sol: input.amountSol,
            campus: input.campus,
            step: 3,
            status: 'active',
            tx_signature: txSignature ?? null,
          })
          .select()
          .single()
        if (data?.id) newEscrow.id = String(data.id)
      }

      const next = [newEscrow, ...escrows]
      setEscrows(next)
      persistLocal({ escrows: next })
      pushToast(
        'Escrow created',
        `${newEscrow.title} (${newEscrow.amountSol} SOL) with ${seller}.`,
        'success',
        txSignature ? explorerTxUrl(txSignature) : undefined,
      )
      return true
    },
    [wallet, profile.handle, supabaseTablesReady, userId, escrows, persistLocal, pushToast],
  )

  const confirmEscrowPickup = useCallback(
    async (escrowId: string) => {
      const target = escrows.find((e) => e.id === escrowId)
      if (!target || target.status !== 'active') return

      let releaseSig = target.txSignature
      // If seller wallet exists and no tx was sent yet on creation, execute real SOL release on pickup!
      if (!releaseSig && isValidSolanaAddress(target.sellerWallet)) {
        const res = await wallet.sendDevnetSol(target.sellerWallet, target.amountSol)
        if (!res.ok) {
          pushToast('On-chain release failed', res.message, 'error')
          return
        }
        releaseSig = res.signature
      }

      if (supabaseTablesReady && navigator.onLine) {
        await supabase
          .from('escrows')
          .update({ step: 4, status: 'released', tx_signature: releaseSig ?? null })
          .eq('id', escrowId)
      }

      const next = escrows.map((e) =>
        e.id === escrowId ? { ...e, step: 4 as const, status: 'released' as const, txSignature: releaseSig } : e,
      )
      setEscrows(next)
      persistLocal({ escrows: next })
      pushToast(
        'Pickup confirmed & released',
        `${target.title} marked completed.`,
        'success',
        releaseSig ? explorerTxUrl(releaseSig) : undefined,
      )
    },
    [escrows, wallet, supabaseTablesReady, persistLocal, pushToast],
  )

  const cancelEscrow = useCallback(
    async (escrowId: string) => {
      if (supabaseTablesReady && navigator.onLine) {
        await supabase.from('escrows').update({ status: 'refunded' }).eq('id', escrowId)
      }
      const next = escrows.map((e) =>
        e.id === escrowId ? { ...e, status: 'refunded' as const } : e,
      )
      setEscrows(next)
      persistLocal({ escrows: next })
      pushToast('Escrow cancelled', 'Order marked as refunded/cancelled.', 'info')
    },
    [supabaseTablesReady, escrows, persistLocal, pushToast],
  )

  const disputeEscrow = useCallback(
    async (escrowId: string) => {
      if (supabaseTablesReady && navigator.onLine) {
        await supabase.from('escrows').update({ status: 'disputed' }).eq('id', escrowId)
      }
      const next = escrows.map((e) =>
        e.id === escrowId ? { ...e, status: 'disputed' as const } : e,
      )
      setEscrows(next)
      persistLocal({ escrows: next })
      pushToast('Dispute opened', 'Escrow flagged for campus arbiter review.', 'info')
    },
    [supabaseTablesReady, escrows, persistLocal, pushToast],
  )

  const queueOfflinePayment = useCallback(
    async (input: {
      recipientWallet: string
      merchant: string
      location: string
      amountSol: number
      memo: string
    }): Promise<OfflinePaymentItem | null> => {
      if (!wallet.connected) {
        pushToast('Connect your Solana wallet first', 'Connect your wallet to sign an offline voucher.', 'error')
        return null
      }
      if (!isValidSolanaAddress(input.recipientWallet)) {
        pushToast('Invalid recipient Solana address', 'Scan a valid Solana Pay QR code or enter a Devnet address.', 'error')
        return null
      }
      if (input.amountSol <= 0 || Number.isNaN(input.amountSol)) {
        pushToast('Invalid amount', 'Enter an amount greater than 0 SOL.', 'error')
        return null
      }

      const signed = await wallet.signSolTxForRelay(input.recipientWallet.trim(), input.amountSol)
      if (!signed.ok || !signed.payload) {
        pushToast('Offline signing failed', signed.message, 'error')
        return null
      }

      const item: OfflinePaymentItem = {
        id: crypto.randomUUID(),
        payerWallet: wallet.address,
        recipientWallet: input.recipientWallet.trim(),
        merchant: input.merchant.trim() || 'Solana Recipient',
        location: input.location.trim() || profile.campus,
        amountSol: input.amountSol,
        memo: input.memo.trim(),
        voucherSignature: signed.payload,
        status: 'queued',
        createdAt: new Date().toISOString(),
      }

      if (supabaseTablesReady && navigator.onLine && userId) {
        const { data } = await supabase
          .from('offline_payments')
          .insert({
            user_id: userId,
            payer_wallet: item.payerWallet,
            recipient_wallet: item.recipientWallet,
            merchant: item.merchant,
            location: item.location,
            amount_sol: item.amountSol,
            memo: item.memo,
            voucher_signature: item.voucherSignature ?? null,
            status: 'queued',
          })
          .select()
          .single()
        if (data?.id) item.id = String(data.id)
      }

      const next = [item, ...offlinePayments]
      setOfflinePayments(next)
      persistLocal({ offlinePayments: next })
      pushToast(
        'Signed Offline Relay QR ready',
        `${item.amountSol} SOL for ${item.merchant}. Have any online relayer scan and broadcast it.`,
        'success',
      )
      return item
    },
    [wallet, profile.campus, supabaseTablesReady, userId, offlinePayments, persistLocal, pushToast],
  )

  const settleOfflinePayment = useCallback(
    async (id: string): Promise<boolean> => {
      const target = offlinePayments.find((p) => p.id === id && p.status === 'queued')
      if (!target) return false
      if (!navigator.onLine) {
        pushToast('Device is offline', 'Any online relayer device can scan the QR and broadcast immediately.', 'error')
        return false
      }

      setOfflinePayments((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: 'settling' } : p)),
      )

      const res = target.voucherSignature?.startsWith('skulplug-relay:')
        ? await wallet.broadcastRelayPayload(target.voucherSignature)
        : await wallet.sendDevnetSol(target.recipientWallet, target.amountSol)
      if (!res.ok) {
        setOfflinePayments((prev) =>
          prev.map((p) => (p.id === id ? { ...p, status: 'queued' } : p)),
        )
        pushToast('Settlement failed', res.message, 'error')
        return false
      }

      if (supabaseTablesReady) {
        await supabase
          .from('offline_payments')
          .update({ status: 'settled', tx_signature: res.signature ?? null })
          .eq('id', id)
      }

      const next = offlinePayments.map((p) =>
        p.id === id ? { ...p, status: 'settled' as const, txSignature: res.signature } : p,
      )
      setOfflinePayments(next)
      persistLocal({ offlinePayments: next })
      pushToast(
        'Settled on Solana Devnet!',
        `${target.merchant} (${target.amountSol} SOL) confirmed on-chain.`,
        'success',
        res.signature ? explorerTxUrl(res.signature) : undefined,
      )
      return true
    },
    [offlinePayments, wallet, supabaseTablesReady, persistLocal, pushToast],
  )

  const settleAllOfflinePayments = useCallback(async () => {
    const pending = offlinePayments.filter((p) => p.status === 'queued')
    for (const item of pending) {
      const ok = await settleOfflinePayment(item.id)
      if (!ok) break
    }
  }, [offlinePayments, settleOfflinePayment])

  const removeOfflinePayment = useCallback(
    async (id: string) => {
      if (supabaseTablesReady && navigator.onLine) {
        await supabase.from('offline_payments').delete().eq('id', id)
      }
      const next = offlinePayments.filter((p) => p.id !== id)
      setOfflinePayments(next)
      persistLocal({ offlinePayments: next })
      pushToast('Queued payment removed', undefined, 'info')
    },
    [supabaseTablesReady, offlinePayments, persistLocal, pushToast],
  )

  const createSplitBill = useCallback(
    async (input: {
      title: string
      category: string
      totalSol: number
      participantHandles: string[]
    }): Promise<boolean> => {
      if (!userId) return false
      const handles = [
        profile.handle,
        ...input.participantHandles
          .map((h) => h.trim())
          .filter(Boolean)
          .map((h) => (h.startsWith('@') ? h : `@${h}`)),
      ]
      const uniqueHandles = Array.from(new Set(handles))
      const share = Number((input.totalSol / uniqueHandles.length).toFixed(4))

      const bill: SplitBill = {
        id: crypto.randomUUID(),
        title: input.title.trim(),
        category: input.category || 'Shared Expense',
        totalSol: input.totalSol,
        creatorHandle: profile.handle,
        creatorWallet: wallet.address,
        status: 'open',
        createdAt: new Date().toISOString(),
        participants: uniqueHandles.map((handle, idx) => ({
          id: crypto.randomUUID(),
          name: idx === 0 ? `${profile.fullName} (You)` : handle.replace(/^@/, ''),
          handle,
          shareSol: share,
          paid: idx === 0,
          isMe: idx === 0,
        })),
      }

      if (supabaseTablesReady && navigator.onLine) {
        const { data } = await supabase
          .from('split_bills')
          .insert({
            creator_id: userId,
            creator_handle: bill.creatorHandle,
            creator_wallet: bill.creatorWallet,
            title: bill.title,
            category: bill.category,
            total_sol: bill.totalSol,
            status: bill.status,
            participants: bill.participants,
          })
          .select()
          .single()
        if (data?.id) bill.id = String(data.id)
      }

      const next = [bill, ...splitBills]
      setSplitBills(next)
      persistLocal({ splitBills: next })
      pushToast('Split bill created', `${bill.title} — ${share} SOL per person.`, 'success')
      return true
    },
    [userId, profile.handle, profile.fullName, wallet.address, supabaseTablesReady, splitBills, persistLocal, pushToast],
  )

  const payMySplitShare = useCallback(
    async (billId: string): Promise<boolean> => {
      const bill = splitBills.find((b) => b.id === billId)
      const me = bill?.participants.find((p) => p.isMe && !p.paid)
      if (!bill || !me) return false

      let sig: string | undefined
      if (isValidSolanaAddress(bill.creatorWallet) && bill.creatorWallet !== wallet.address) {
        const res = await wallet.sendDevnetSol(bill.creatorWallet, me.shareSol)
        if (!res.ok) {
          pushToast('Payment failed', res.message, 'error')
          return false
        }
        sig = res.signature
      }

      const nextParticipants = bill.participants.map((p) =>
        p.isMe ? { ...p, paid: true, txSignature: sig } : p,
      )
      const nextStatus: SplitBill['status'] = nextParticipants.every((p) => p.paid)
        ? 'settled'
        : 'open'

      if (supabaseTablesReady && navigator.onLine) {
        await supabase
          .from('split_bills')
          .update({ participants: nextParticipants, status: nextStatus })
          .eq('id', billId)
      }

      const next = splitBills.map((b) =>
        b.id === billId ? { ...b, participants: nextParticipants, status: nextStatus } : b,
      )
      setSplitBills(next)
      persistLocal({ splitBills: next })
      pushToast(
        'Share paid',
        `Marked ${me.shareSol} SOL paid for ${bill.title}.`,
        'success',
        sig ? explorerTxUrl(sig) : undefined,
      )
      return true
    },
    [splitBills, wallet, supabaseTablesReady, persistLocal, pushToast],
  )

  const markParticipantPaid = useCallback(
    async (billId: string, participantId: string) => {
      const bill = splitBills.find((b) => b.id === billId)
      if (!bill) return
      const nextParticipants = bill.participants.map((p) =>
        p.id === participantId ? { ...p, paid: true } : p,
      )
      const nextStatus: SplitBill['status'] = nextParticipants.every((p) => p.paid)
        ? 'settled'
        : 'open'

      if (supabaseTablesReady && navigator.onLine) {
        await supabase
          .from('split_bills')
          .update({ participants: nextParticipants, status: nextStatus })
          .eq('id', billId)
      }

      const next = splitBills.map((b) =>
        b.id === billId ? { ...b, participants: nextParticipants, status: nextStatus } : b,
      )
      setSplitBills(next)
      persistLocal({ splitBills: next })
      pushToast('Share recorded', 'Participant marked as paid.', 'info')
    },
    [splitBills, supabaseTablesReady, persistLocal, pushToast],
  )

  const settleSplitBill = useCallback(
    async (billId: string) => {
      const bill = splitBills.find((b) => b.id === billId)
      if (!bill) return
      const nextParticipants = bill.participants.map((p) => ({ ...p, paid: true }))
      if (supabaseTablesReady && navigator.onLine) {
        await supabase
          .from('split_bills')
          .update({ participants: nextParticipants, status: 'settled' })
          .eq('id', billId)
      }
      const next = splitBills.map((b) =>
        b.id === billId ? { ...b, participants: nextParticipants, status: 'settled' as const } : b,
      )
      setSplitBills(next)
      persistLocal({ splitBills: next })
      pushToast('Split bill settled', `${bill.title} is now closed.`, 'success')
    },
    [splitBills, supabaseTablesReady, persistLocal, pushToast],
  )

  const createBusinessOrder = useCallback(
    async (input: {
      itemSummary: string
      amountSol: number
      customerHandle: string
      channel: 'Counter QR' | 'Offline QR'
      txSignature?: string
    }) => {
      const order: BusinessOrder = {
        id: crypto.randomUUID(),
        customerHandle: input.customerHandle.trim() || 'Walk-in customer',
        itemSummary: input.itemSummary.trim(),
        amountSol: input.amountSol,
        channel: input.channel,
        status: input.txSignature ? 'paid' : 'pending',
        txSignature: input.txSignature,
        createdAt: new Date().toISOString(),
      }
      if (supabaseTablesReady && navigator.onLine && userId) {
        const { data } = await supabase
          .from('business_orders')
          .insert({
            merchant_id: userId,
            customer_handle: order.customerHandle,
            item_summary: order.itemSummary,
            amount_sol: order.amountSol,
            channel: order.channel,
            status: order.status,
            tx_signature: order.txSignature ?? null,
          })
          .select()
          .single()
        if (data?.id) order.id = String(data.id)
      }
      const next = [order, ...businessOrders]
      setBusinessOrders(next)
      persistLocal({ businessOrders: next })
      pushToast('Counter charge created', `${order.itemSummary} (${order.amountSol} SOL) logged.`, 'success')
    },
    [supabaseTablesReady, userId, businessOrders, persistLocal, pushToast],
  )

  const fulfillBusinessOrder = useCallback(
    async (orderId: string) => {
      if (supabaseTablesReady && navigator.onLine) {
        await supabase.from('business_orders').update({ status: 'fulfilled' }).eq('id', orderId)
      }
      const next = businessOrders.map((o) =>
        o.id === orderId ? { ...o, status: 'fulfilled' as const } : o,
      )
      setBusinessOrders(next)
      persistLocal({ businessOrders: next })
      pushToast('Order fulfilled', 'Counter order marked complete.', 'success')
    },
    [supabaseTablesReady, businessOrders, persistLocal, pushToast],
  )

  const pendingOffline = useMemo(
    () => offlinePayments.filter((p) => p.status === 'queued' || p.status === 'settling'),
    [offlinePayments],
  )
  const pendingOfflineCount = pendingOffline.length
  const queuedOfflineTotalSol = useMemo(
    () => Number(pendingOffline.reduce((sum, p) => sum + p.amountSol, 0).toFixed(4)),
    [pendingOffline],
  )

  const value = useMemo<DashboardContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      searchQuery,
      setSearchQuery,
      loadingData,
      supabaseTablesReady,
      isOnline,
      profile,
      listings,
      escrows,
      splitBills,
      offlinePayments,
      businessOrders,
      pendingOfflineCount,
      queuedOfflineTotalSol,
      toasts,
      dismissToast,
      pushToast,
      reloadData,
      publishListing,
      deleteListing,
      buyListingWithEscrow,
      createCustomEscrow,
      confirmEscrowPickup,
      cancelEscrow,
      disputeEscrow,
      queueOfflinePayment,
      settleOfflinePayment,
      settleAllOfflinePayments,
      removeOfflinePayment,
      createSplitBill,
      payMySplitShare,
      markParticipantPaid,
      settleSplitBill,
      createBusinessOrder,
      fulfillBusinessOrder,
      toggleBusinessMode,
      updateProfile,
    }),
    [
      activeTab,
      searchQuery,
      loadingData,
      supabaseTablesReady,
      isOnline,
      profile,
      listings,
      escrows,
      splitBills,
      offlinePayments,
      businessOrders,
      pendingOfflineCount,
      queuedOfflineTotalSol,
      toasts,
      dismissToast,
      pushToast,
      reloadData,
      publishListing,
      deleteListing,
      buyListingWithEscrow,
      createCustomEscrow,
      confirmEscrowPickup,
      cancelEscrow,
      disputeEscrow,
      queueOfflinePayment,
      settleOfflinePayment,
      settleAllOfflinePayments,
      removeOfflinePayment,
      createSplitBill,
      payMySplitShare,
      markParticipantPaid,
      settleSplitBill,
      createBusinessOrder,
      fulfillBusinessOrder,
      toggleBusinessMode,
      updateProfile,
    ],
  )

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext)
  if (!ctx) throw new Error('useDashboard must be used inside DashboardProvider')
  return ctx
}
