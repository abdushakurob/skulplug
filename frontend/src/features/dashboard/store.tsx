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
import type {
  ActivityItem,
  BusinessOrder,
  CampusLocation,
  DashboardTab,
  EscrowItem,
  Listing,
  ListingCategory,
  NotificationItem,
  OfflineQueueItem,
  SplitBill,
  ToastMessage,
  UserProfile,
} from './types'
import { formatTimeNow } from './utils'

const STATE_STORAGE_KEY = 'skulplug_dashboard_state_v1'

interface PersistedDashboardState {
  usdcBalance: number
  offlineReserveUsdc: number
  businessMode: boolean
  isOfflineSimulated: boolean
  profile: UserProfile
  listings: Listing[]
  escrows: EscrowItem[]
  offlineQueue: OfflineQueueItem[]
  activities: ActivityItem[]
  splitBills: SplitBill[]
  businessOrders: BusinessOrder[]
  notifications: NotificationItem[]
}

const DEFAULT_LISTINGS: Listing[] = [
  {
    id: 'lst-1',
    title: 'MTH 201 Past Questions & Notes',
    category: 'Textbooks',
    campus: 'Gidan Kwano',
    priceUsdc: 1.5,
    sellerHandle: '@aminu_csc',
    sellerName: 'Aminu S.',
    description:
      'Complete bound past questions (2018–2025) with worked solutions for MTH 201 Linear Algebra & Differential Equations. Clean pages, pickup at Library entrance.',
    isService: false,
    createdAt: '2 hours ago',
  },
  {
    id: 'lst-2',
    title: 'HP 65W USB-C Laptop Charger',
    category: 'Electronics',
    campus: 'Bosso',
    priceUsdc: 12.0,
    sellerHandle: '@sadiq_tech',
    sellerName: 'Sadiq M.',
    description:
      'Original HP 65W USB-C power adapter. Tested on EliteBook and Dell XPS. Includes 3-day campus escrow verification guarantee.',
    isService: false,
    createdAt: '4 hours ago',
  },
  {
    id: 'lst-3',
    title: '300L CSC Exam Tutoring (2 hrs)',
    category: 'Tutoring',
    campus: 'Gidan Kwano',
    priceUsdc: 4.0,
    sellerHandle: '@zainab_dev',
    sellerName: 'Zainab K.',
    description:
      '1-on-1 or small group crash course covering Data Structures, Algorithms, and Operating Systems before exams. Flexible slots at SEET Hub.',
    isService: true,
    createdAt: 'Yesterday',
  },
  {
    id: 'lst-4',
    title: 'UI/UX Flyer & Poster Design',
    category: 'Design gigs',
    campus: 'Gidan Kwano',
    priceUsdc: 6.5,
    sellerHandle: '@ufid_studio',
    sellerName: 'Ufid Studio',
    description:
      'High-resolution event flyers, department dinner banners, or hackathon pitch decks delivered in 24 hours with 2 revisions included.',
    isService: true,
    createdAt: 'Yesterday',
  },
  {
    id: 'lst-5',
    title: 'Standing Rechargeable Fan',
    category: 'Dorm gear',
    campus: 'Bosso',
    priceUsdc: 18.0,
    sellerHandle: '@kemi_hostel',
    sellerName: 'Kemi O.',
    description:
      '16-inch rechargeable standing fan with dual battery and USB charging port. Lasts 10+ hours overnight during power outages.',
    isService: false,
    createdAt: '2 days ago',
  },
  {
    id: 'lst-6',
    title: 'Engineering Drawing Board',
    category: 'Dorm gear',
    campus: 'Gidan Kwano',
    priceUsdc: 7.5,
    sellerHandle: '@musa_mech',
    sellerName: 'Musa A.',
    description:
      'A2 drawing board with T-square and set squares in great condition. Ideal for 100L/200L Engineering & Architecture students.',
    isService: false,
    createdAt: '3 days ago',
  },
]

const DEFAULT_ESCROWS: EscrowItem[] = [
  {
    id: 'esc-1',
    title: 'CSC 301 Data Structures Textbook',
    amountUsdc: 3.0,
    sellerHandle: '@tunde_gk',
    buyerHandle: '@ibrahim_d',
    campus: 'Gidan Kwano',
    step: 3,
    status: 'active',
    createdAt: 'Today, 11:40 AM',
  },
]

const DEFAULT_OFFLINE_QUEUE: OfflineQueueItem[] = [
  {
    id: 'off-1',
    merchant: 'Campus Print Shop',
    location: 'GK Gate',
    amountUsdc: 2.5,
    method: 'QR Signed',
    createdAt: 'Today, 9:05 AM',
    status: 'queued',
  },
  {
    id: 'off-2',
    merchant: 'Cafeteria 2',
    location: 'Gidan Kwano',
    amountUsdc: 1.2,
    method: 'QR Signed',
    createdAt: 'Today, 12:20 PM',
    status: 'queued',
  },
]

const DEFAULT_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-1',
    title: 'Payment received • @fatim...',
    subtitle: 'Today, 2:14 PM',
    timestamp: 'Today, 2:14 PM',
    amountUsdc: 12.0,
    type: 'received',
  },
  {
    id: 'act-2',
    title: 'Escrow funded • CSC 301 Bo...',
    subtitle: 'Today, 11:40 AM',
    timestamp: 'Today, 11:40 AM',
    amountUsdc: -3.0,
    type: 'escrow',
  },
  {
    id: 'act-3',
    title: 'Offline QR • Campus Print Sh...',
    subtitle: 'Today, 9:05 AM',
    timestamp: 'Today, 9:05 AM',
    amountUsdc: -2.5,
    type: 'offline',
  },
  {
    id: 'act-4',
    title: 'Split Bill settled • Hostel Wi-Fi',
    subtitle: 'Yesterday, 6:30 PM',
    timestamp: 'Yesterday, 6:30 PM',
    amountUsdc: 4.5,
    type: 'split',
  },
  {
    id: 'act-5',
    title: 'Tutoring session • @david_e...',
    subtitle: 'Nov 26, 4:15 PM',
    timestamp: 'Nov 26, 4:15 PM',
    amountUsdc: -4.0,
    type: 'sent',
  },
]

const DEFAULT_SPLIT_BILLS: SplitBill[] = [
  {
    id: 'spl-1',
    title: 'Room 204 Hostel Wi-Fi & Light Bill',
    category: 'Utilities',
    totalUsdc: 20.0,
    createdBy: '@ibrahim_d',
    createdAt: 'Today, 10:15 AM',
    status: 'open',
    participants: [
      { id: 'p-1', name: 'Ibrahim D. (You)', handle: '@ibrahim_d', shareUsdc: 5.0, paid: true, isMe: true },
      { id: 'p-2', name: 'Tunde O.', handle: '@tunde_gk', shareUsdc: 5.0, paid: true },
      { id: 'p-3', name: 'Sadiq M.', handle: '@sadiq_tech', shareUsdc: 5.0, paid: false },
      { id: 'p-4', name: 'Musa A.', handle: '@musa_mech', shareUsdc: 5.0, paid: false },
    ],
  },
  {
    id: 'spl-2',
    title: 'CSC 301 Group Project Printing',
    category: 'Academics',
    totalUsdc: 9.0,
    createdBy: '@zainab_dev',
    createdAt: 'Yesterday, 3:45 PM',
    status: 'open',
    participants: [
      { id: 'p-5', name: 'Zainab K.', handle: '@zainab_dev', shareUsdc: 3.0, paid: true },
      { id: 'p-6', name: 'Ibrahim D. (You)', handle: '@ibrahim_d', shareUsdc: 3.0, paid: false, isMe: true },
      { id: 'p-7', name: 'Aminu S.', handle: '@aminu_csc', shareUsdc: 3.0, paid: true },
    ],
  },
]

const DEFAULT_BUSINESS_ORDERS: BusinessOrder[] = [
  {
    id: 'ord-1',
    customerHandle: '@fatima_b',
    itemSummary: 'Spiral Binding + 40pg Print',
    amountUsdc: 2.2,
    channel: 'Counter QR',
    status: 'paid',
    createdAt: '12 mins ago',
  },
  {
    id: 'ord-2',
    customerHandle: '@david_eng',
    itemSummary: 'Lab Manual Photocopy (x2)',
    amountUsdc: 1.5,
    channel: 'Offline QR',
    status: 'pending',
    createdAt: '28 mins ago',
  },
  {
    id: 'ord-3',
    customerHandle: '@chidi_arc',
    itemSummary: 'A2 Color Plotter Print',
    amountUsdc: 3.8,
    channel: 'Counter QR',
    status: 'fulfilled',
    createdAt: '1 hour ago',
  },
]

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'not-1',
    title: 'Escrow ready for pickup',
    detail: 'CSC 301 Data Structures Textbook is in escrow with @tunde_gk. Confirm pickup when you meet.',
    time: '18m ago',
    read: false,
    tone: 'warning',
  },
  {
    id: 'not-2',
    title: 'Payment received (+12.00 USDC)',
    detail: '@fatima_b sent 12.00 USDC to your SkulPlug wallet on Solana Devnet.',
    time: '2h ago',
    read: false,
    tone: 'success',
  },
  {
    id: 'not-3',
    title: '2 Offline QR receipts queued',
    detail: '3.70 USDC locked from Offline Reserve and ready to settle on Devnet.',
    time: '4h ago',
    read: true,
    tone: 'info',
  },
]

function makeDefaultState(userEmail?: string | null, metaName?: string | null): PersistedDashboardState {
  const derivedName =
    metaName?.trim() ||
    (userEmail
      ? userEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : 'Ibrahim Danjuma')

  const derivedHandle =
    '@' +
    derivedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 14)

  return {
    usdcBalance: 125.0,
    offlineReserveUsdc: 15.0,
    businessMode: false,
    isOfflineSimulated: false,
    profile: {
      fullName: derivedName || 'Ibrahim Danjuma',
      handle: derivedHandle || '@ibrahim_d',
      university: 'FUTMinna',
      campusShort: 'GK',
      campus: 'Gidan Kwano',
      department: '300L Computer Science',
    },
    listings: DEFAULT_LISTINGS,
    escrows: DEFAULT_ESCROWS,
    offlineQueue: DEFAULT_OFFLINE_QUEUE,
    activities: DEFAULT_ACTIVITIES,
    splitBills: DEFAULT_SPLIT_BILLS,
    businessOrders: DEFAULT_BUSINESS_ORDERS,
    notifications: DEFAULT_NOTIFICATIONS,
  }
}

function loadState(userEmail?: string | null, metaName?: string | null): PersistedDashboardState {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedDashboardState>
      const fallback = makeDefaultState(userEmail, metaName)
      return {
        ...fallback,
        ...parsed,
        profile: { ...fallback.profile, ...(parsed.profile ?? {}) },
      }
    }
  } catch {
    // Fallback to default state
  }
  return makeDefaultState(userEmail, metaName)
}

interface DashboardContextValue extends PersistedDashboardState {
  activeTab: DashboardTab
  setActiveTab: (tab: DashboardTab) => void
  searchQuery: string
  setSearchQuery: (q: string) => void
  toasts: ToastMessage[]
  dismissToast: (id: string) => void
  pushToast: (title: string, description?: string, tone?: ToastMessage['tone']) => void
  unreadNotifications: number
  pendingOfflineCount: number
  queuedOfflineTotal: number
  publishListing: (input: {
    title: string
    category: ListingCategory
    campus: CampusLocation
    priceUsdc: number
    description: string
  }) => void
  deleteListing: (id: string) => void
  buyListingWithEscrow: (listing: Listing) => boolean
  createCustomEscrow: (input: {
    title: string
    sellerHandle: string
    amountUsdc: number
    campus: CampusLocation
  }) => boolean
  confirmEscrowPickup: (escrowId: string) => void
  cancelEscrow: (escrowId: string) => void
  disputeEscrow: (escrowId: string) => void
  sendCampusUsdc: (recipient: string, amountUsdc: number, memo: string) => boolean
  recordOnChainSolSend: (recipient: string, solAmount: number, signature: string) => void
  receiveIncomingPayment: (fromHandle: string, amountUsdc: number, memo: string) => void
  queueOfflinePayment: (merchant: string, location: string, amountUsdc: number) => boolean
  settleOfflineItem: (id: string) => void
  settleAllOffline: () => void
  updateOfflineReserve: (nextReserve: number) => void
  toggleOfflineSimulation: () => void
  createSplitBill: (input: {
    title: string
    category: string
    totalUsdc: number
    participantHandles: string[]
  }) => void
  payMySplitShare: (billId: string) => boolean
  markParticipantPaid: (billId: string, participantId: string) => void
  settleSplitBill: (billId: string) => void
  toggleBusinessMode: () => void
  createBusinessCharge: (itemSummary: string, amountUsdc: number, customerHandle: string) => void
  completeBusinessOrder: (orderId: string) => void
  markAllNotificationsRead: () => void
  updateProfile: (patch: Partial<UserProfile>) => void
  resetDemoData: () => void
}

const DashboardContext = createContext<DashboardContextValue | null>(null)

export function DashboardProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const metaName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    null

  const [state, setState] = useState<PersistedDashboardState>(() => loadState(user?.email, metaName))
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview')
  const [searchQuery, setSearchQuery] = useState('')
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  useEffect(() => {
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage errors
    }
  }, [state])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastMessage['tone'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }])
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 4200)
    },
    [],
  )

  const publishListing = useCallback(
    (input: {
      title: string
      category: ListingCategory
      campus: CampusLocation
      priceUsdc: number
      description: string
    }) => {
      const isService = input.category === 'Tutoring' || input.category === 'Design gigs'
      const newListing: Listing = {
        id: `lst-${Date.now()}`,
        title: input.title.trim(),
        category: input.category,
        campus: input.campus,
        priceUsdc: Number(input.priceUsdc),
        sellerHandle: state.profile.handle,
        sellerName: state.profile.fullName,
        description:
          input.description.trim() ||
          `Listed on ${input.campus} campus. Protected by SkulPlug Solana escrow.`,
        isService,
        isMine: true,
        createdAt: 'Just now',
      }
      setState((prev) => ({
        ...prev,
        listings: [newListing, ...prev.listings],
        notifications: [
          {
            id: `not-${Date.now()}`,
            title: 'Listing published',
            detail: `${newListing.title} is now live in ${newListing.campus} (${newListing.priceUsdc.toFixed(2)} USDC).`,
            time: 'Just now',
            read: false,
            tone: 'success',
          },
          ...prev.notifications,
        ],
      }))
      pushToast('Campus listing published', `${newListing.title} is live on SkulPlug.`, 'success')
    },
    [state.profile.fullName, state.profile.handle, pushToast],
  )

  const deleteListing = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        listings: prev.listings.filter((l) => l.id !== id),
      }))
      pushToast('Listing removed', 'Your listing was removed from the marketplace.', 'info')
    },
    [pushToast],
  )

  const buyListingWithEscrow = useCallback(
    (listing: Listing): boolean => {
      if (state.usdcBalance < listing.priceUsdc) {
        pushToast(
          'Insufficient USDC balance',
          `You need ${listing.priceUsdc.toFixed(2)} USDC to fund escrow for this item.`,
          'error',
        )
        return false
      }
      const now = formatTimeNow()
      const newEscrow: EscrowItem = {
        id: `esc-${Date.now()}`,
        title: listing.title,
        amountUsdc: listing.priceUsdc,
        sellerHandle: listing.sellerHandle,
        buyerHandle: state.profile.handle,
        campus: listing.campus,
        step: 3,
        status: 'active',
        createdAt: now,
      }
      const newActivity: ActivityItem = {
        id: `act-${Date.now()}`,
        title: `Escrow funded • ${listing.title}`,
        subtitle: now,
        timestamp: now,
        amountUsdc: -listing.priceUsdc,
        type: 'escrow',
      }
      setState((prev) => ({
        ...prev,
        usdcBalance: Number((prev.usdcBalance - listing.priceUsdc).toFixed(2)),
        escrows: [newEscrow, ...prev.escrows],
        activities: [newActivity, ...prev.activities],
        notifications: [
          {
            id: `not-${Date.now()}`,
            title: 'Escrow funded',
            detail: `${listing.priceUsdc.toFixed(2)} USDC locked for ${listing.title} with ${listing.sellerHandle}.`,
            time: 'Just now',
            read: false,
            tone: 'info',
          },
          ...prev.notifications,
        ],
      }))
      pushToast(
        'Escrow funded!',
        `${listing.priceUsdc.toFixed(2)} USDC locked until you confirm campus pickup.`,
        'success',
      )
      return true
    },
    [state.usdcBalance, state.profile.handle, pushToast],
  )

  const createCustomEscrow = useCallback(
    (input: { title: string; sellerHandle: string; amountUsdc: number; campus: CampusLocation }): boolean => {
      if (state.usdcBalance < input.amountUsdc) {
        pushToast('Insufficient USDC balance', 'Reduce escrow amount or fund your wallet first.', 'error')
        return false
      }
      const now = formatTimeNow()
      const seller = input.sellerHandle.startsWith('@') ? input.sellerHandle : `@${input.sellerHandle}`
      const newEscrow: EscrowItem = {
        id: `esc-${Date.now()}`,
        title: input.title.trim(),
        amountUsdc: input.amountUsdc,
        sellerHandle: seller,
        buyerHandle: state.profile.handle,
        campus: input.campus,
        step: 3,
        status: 'active',
        createdAt: now,
      }
      setState((prev) => ({
        ...prev,
        usdcBalance: Number((prev.usdcBalance - input.amountUsdc).toFixed(2)),
        escrows: [newEscrow, ...prev.escrows],
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `Escrow funded • ${input.title.trim()}`,
            subtitle: now,
            timestamp: now,
            amountUsdc: -input.amountUsdc,
            type: 'escrow',
          },
          ...prev.activities,
        ],
      }))
      pushToast('Escrow created', `${input.amountUsdc.toFixed(2)} USDC locked for ${seller}.`, 'success')
      return true
    },
    [state.usdcBalance, state.profile.handle, pushToast],
  )

  const confirmEscrowPickup = useCallback(
    (escrowId: string) => {
      const target = state.escrows.find((e) => e.id === escrowId)
      if (!target || target.status !== 'active') return
      const now = formatTimeNow()
      setState((prev) => ({
        ...prev,
        escrows: prev.escrows.map((e) =>
          e.id === escrowId ? { ...e, step: 4, status: 'released' } : e,
        ),
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `Escrow released • ${target.title}`,
            subtitle: `${now} • Paid to ${target.sellerHandle}`,
            timestamp: now,
            amountUsdc: -target.amountUsdc,
            type: 'escrow',
          },
          ...prev.activities,
        ],
        notifications: [
          {
            id: `not-${Date.now()}`,
            title: 'Pickup confirmed & funds released',
            detail: `${target.amountUsdc.toFixed(2)} USDC released to ${target.sellerHandle}.`,
            time: 'Just now',
            read: false,
            tone: 'success',
          },
          ...prev.notifications,
        ],
      }))
      pushToast(
        'Pickup confirmed!',
        `${target.amountUsdc.toFixed(2)} USDC released to ${target.sellerHandle}.`,
        'success',
      )
    },
    [state.escrows, pushToast],
  )

  const cancelEscrow = useCallback(
    (escrowId: string) => {
      const target = state.escrows.find((e) => e.id === escrowId)
      if (!target || target.status !== 'active') return
      const now = formatTimeNow()
      setState((prev) => ({
        ...prev,
        usdcBalance: Number((prev.usdcBalance + target.amountUsdc).toFixed(2)),
        escrows: prev.escrows.map((e) =>
          e.id === escrowId ? { ...e, status: 'refunded' } : e,
        ),
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `Escrow refunded • ${target.title}`,
            subtitle: now,
            timestamp: now,
            amountUsdc: target.amountUsdc,
            type: 'received',
          },
          ...prev.activities,
        ],
      }))
      pushToast(
        'Escrow cancelled & refunded',
        `${target.amountUsdc.toFixed(2)} USDC returned to your available balance.`,
        'info',
      )
    },
    [state.escrows, pushToast],
  )

  const disputeEscrow = useCallback(
    (escrowId: string) => {
      const target = state.escrows.find((e) => e.id === escrowId)
      if (!target || target.status !== 'active') return
      setState((prev) => ({
        ...prev,
        escrows: prev.escrows.map((e) =>
          e.id === escrowId ? { ...e, status: 'disputed' } : e,
        ),
        notifications: [
          {
            id: `not-${Date.now()}`,
            title: 'Escrow dispute opened',
            detail: `Campus arbiter notified for ${target.title}. Funds remain safely locked.`,
            time: 'Just now',
            read: false,
            tone: 'warning',
          },
          ...prev.notifications,
        ],
      }))
      pushToast('Dispute opened', 'Funds remain locked while the campus arbiter reviews.', 'info')
    },
    [state.escrows, pushToast],
  )

  const sendCampusUsdc = useCallback(
    (recipient: string, amountUsdc: number, memo: string): boolean => {
      if (amountUsdc <= 0 || Number.isNaN(amountUsdc)) {
        pushToast('Enter a valid amount', 'Amount must be greater than 0 USDC.', 'error')
        return false
      }
      if (state.usdcBalance < amountUsdc) {
        pushToast('Insufficient USDC balance', 'Your available balance is too low for this transfer.', 'error')
        return false
      }
      const now = formatTimeNow()
      setState((prev) => ({
        ...prev,
        usdcBalance: Number((prev.usdcBalance - amountUsdc).toFixed(2)),
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `${memo ? `${memo} • ` : 'Sent to '}${recipient}`,
            subtitle: now,
            timestamp: now,
            amountUsdc: -amountUsdc,
            type: 'sent',
          },
          ...prev.activities,
        ],
      }))
      pushToast('Payment sent', `Sent ${amountUsdc.toFixed(2)} USDC to ${recipient}.`, 'success')
      return true
    },
    [state.usdcBalance, pushToast],
  )

  const recordOnChainSolSend = useCallback(
    (recipient: string, solAmount: number, signature: string) => {
      const now = formatTimeNow()
      setState((prev) => ({
        ...prev,
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `Devnet SOL sent (${solAmount} SOL) • ${recipient.slice(0, 6)}…`,
            subtitle: now,
            timestamp: now,
            amountUsdc: 0,
            type: 'onchain',
            txSignature: signature,
          },
          ...prev.activities,
        ],
      }))
    },
    [],
  )

  const receiveIncomingPayment = useCallback(
    (fromHandle: string, amountUsdc: number, memo: string) => {
      const now = formatTimeNow()
      setState((prev) => ({
        ...prev,
        usdcBalance: Number((prev.usdcBalance + amountUsdc).toFixed(2)),
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `${memo ? `${memo} • ` : 'Payment received • '}${fromHandle}`,
            subtitle: now,
            timestamp: now,
            amountUsdc,
            type: 'received',
          },
          ...prev.activities,
        ],
        notifications: [
          {
            id: `not-${Date.now()}`,
            title: `Received +${amountUsdc.toFixed(2)} USDC`,
            detail: `${fromHandle} paid your SkulPlug QR request.`,
            time: 'Just now',
            read: false,
            tone: 'success',
          },
          ...prev.notifications,
        ],
      }))
      pushToast('Payment received!', `+${amountUsdc.toFixed(2)} USDC from ${fromHandle}.`, 'success')
    },
    [pushToast],
  )

  const queueOfflinePayment = useCallback(
    (merchant: string, location: string, amountUsdc: number): boolean => {
      const queuedTotal = state.offlineQueue
        .filter((i) => i.status === 'queued')
        .reduce((sum, i) => sum + i.amountUsdc, 0)

      if (queuedTotal + amountUsdc > state.offlineReserveUsdc) {
        pushToast(
          'Offline reserve exceeded',
          `Increase your Offline Reserve (currently ${state.offlineReserveUsdc.toFixed(2)} USDC) to queue this payment.`,
          'error',
        )
        return false
      }
      const now = formatTimeNow()
      const newItem: OfflineQueueItem = {
        id: `off-${Date.now()}`,
        merchant: merchant.trim(),
        location: location.trim() || state.profile.campus,
        amountUsdc,
        method: 'QR Signed',
        createdAt: now,
        status: 'queued',
      }
      setState((prev) => ({
        ...prev,
        offlineQueue: [newItem, ...prev.offlineQueue],
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `Offline QR • ${newItem.merchant}`,
            subtitle: `${now} • Queued`,
            timestamp: now,
            amountUsdc: -amountUsdc,
            type: 'offline',
          },
          ...prev.activities,
        ],
      }))
      pushToast(
        'Offline QR payment signed',
        `${amountUsdc.toFixed(2)} USDC locked for ${newItem.merchant}. Will settle automatically online.`,
        'info',
      )
      return true
    },
    [state.offlineQueue, state.offlineReserveUsdc, state.profile.campus, pushToast],
  )

  const settleOfflineItem = useCallback(
    (id: string) => {
      const item = state.offlineQueue.find((q) => q.id === id && q.status === 'queued')
      if (!item) return
      if (state.isOfflineSimulated) {
        pushToast('Device is in Offline mode', 'Reconnect online to settle queued payments on Solana.', 'error')
        return
      }
      const now = formatTimeNow()
      setState((prev) => ({
        ...prev,
        usdcBalance: Number(Math.max(0, prev.usdcBalance - item.amountUsdc).toFixed(2)),
        offlineQueue: prev.offlineQueue.map((q) => (q.id === id ? { ...q, status: 'settled' } : q)),
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `Offline settled • ${item.merchant}`,
            subtitle: `${now} • Confirmed on Devnet`,
            timestamp: now,
            amountUsdc: -item.amountUsdc,
            type: 'offline',
          },
          ...prev.activities,
        ],
      }))
      pushToast('Offline payment settled', `${item.merchant} (${item.amountUsdc.toFixed(2)} USDC) settled on Solana.`, 'success')
    },
    [state.offlineQueue, state.isOfflineSimulated, pushToast],
  )

  const settleAllOffline = useCallback(() => {
    if (state.isOfflineSimulated) {
      pushToast('You are offline', 'Switch back online to settle your Offline Pay Queue.', 'error')
      return
    }
    const pending = state.offlineQueue.filter((q) => q.status === 'queued')
    if (pending.length === 0) return
    const total = pending.reduce((sum, q) => sum + q.amountUsdc, 0)
    const now = formatTimeNow()
    setState((prev) => ({
      ...prev,
      usdcBalance: Number(Math.max(0, prev.usdcBalance - total).toFixed(2)),
      offlineQueue: prev.offlineQueue.map((q) => (q.status === 'queued' ? { ...q, status: 'settled' } : q)),
      activities: [
        {
          id: `act-${Date.now()}`,
          title: `Settled ${pending.length} offline QR payments`,
          subtitle: `${now} • Confirmed on Devnet`,
          timestamp: now,
          amountUsdc: -total,
          type: 'offline',
        },
        ...prev.activities,
      ],
    }))
    pushToast(
      'Offline queue settled!',
      `${pending.length} receipt${pending.length > 1 ? 's' : ''} (${total.toFixed(2)} USDC) settled on Solana Devnet.`,
      'success',
    )
  }, [state.offlineQueue, state.isOfflineSimulated, pushToast])

  const updateOfflineReserve = useCallback(
    (nextReserve: number) => {
      const clamped = Math.max(5, Math.min(100, Number(nextReserve.toFixed(2))))
      setState((prev) => ({ ...prev, offlineReserveUsdc: clamped }))
      pushToast('Offline Reserve updated', `Reserve cap set to ${clamped.toFixed(2)} USDC.`, 'info')
    },
    [pushToast],
  )

  const toggleOfflineSimulation = useCallback(() => {
    setState((prev) => {
      const next = !prev.isOfflineSimulated
      return { ...prev, isOfflineSimulated: next }
    })
  }, [])

  const createSplitBill = useCallback(
    (input: { title: string; category: string; totalUsdc: number; participantHandles: string[] }) => {
      const handles = [
        state.profile.handle,
        ...input.participantHandles
          .map((h) => h.trim())
          .filter(Boolean)
          .map((h) => (h.startsWith('@') ? h : `@${h}`)),
      ]
      const uniqueHandles = Array.from(new Set(handles))
      const share = Number((input.totalUsdc / uniqueHandles.length).toFixed(2))
      const now = formatTimeNow()

      const bill: SplitBill = {
        id: `spl-${Date.now()}`,
        title: input.title.trim(),
        category: input.category || 'Shared Expense',
        totalUsdc: input.totalUsdc,
        createdBy: state.profile.handle,
        createdAt: now,
        status: 'open',
        participants: uniqueHandles.map((handle, idx) => ({
          id: `p-${Date.now()}-${idx}`,
          name: idx === 0 ? `${state.profile.fullName} (You)` : handle.replace(/^@/, ''),
          handle,
          shareUsdc: share,
          paid: idx === 0,
          isMe: idx === 0,
        })),
      }
      setState((prev) => ({
        ...prev,
        splitBills: [bill, ...prev.splitBills],
      }))
      pushToast(
        'Split bill created',
        `${bill.title} split across ${uniqueHandles.length} students (${share.toFixed(2)} USDC each).`,
        'success',
      )
    },
    [state.profile.fullName, state.profile.handle, pushToast],
  )

  const payMySplitShare = useCallback(
    (billId: string): boolean => {
      const bill = state.splitBills.find((b) => b.id === billId)
      const me = bill?.participants.find((p) => p.isMe && !p.paid)
      if (!bill || !me) return false
      if (state.usdcBalance < me.shareUsdc) {
        pushToast('Insufficient USDC balance', `You need ${me.shareUsdc.toFixed(2)} USDC to pay your share.`, 'error')
        return false
      }
      const now = formatTimeNow()
      setState((prev) => ({
        ...prev,
        usdcBalance: Number((prev.usdcBalance - me.shareUsdc).toFixed(2)),
        splitBills: prev.splitBills.map((b) => {
          if (b.id !== billId) return b
          const nextParticipants = b.participants.map((p) => (p.isMe ? { ...p, paid: true } : p))
          const allPaid = nextParticipants.every((p) => p.paid)
          return { ...b, participants: nextParticipants, status: allPaid ? 'settled' : 'open' }
        }),
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `Split share paid • ${bill.title}`,
            subtitle: now,
            timestamp: now,
            amountUsdc: -me.shareUsdc,
            type: 'split',
          },
          ...prev.activities,
        ],
      }))
      pushToast('Share paid!', `Paid ${me.shareUsdc.toFixed(2)} USDC for ${bill.title}.`, 'success')
      return true
    },
    [state.splitBills, state.usdcBalance, pushToast],
  )

  const markParticipantPaid = useCallback(
    (billId: string, participantId: string) => {
      setState((prev) => ({
        ...prev,
        splitBills: prev.splitBills.map((b) => {
          if (b.id !== billId) return b
          const nextParticipants = b.participants.map((p) =>
            p.id === participantId ? { ...p, paid: true } : p,
          )
          const allPaid = nextParticipants.every((p) => p.paid)
          return { ...b, participants: nextParticipants, status: allPaid ? 'settled' : 'open' }
        }),
      }))
      pushToast('Contribution recorded', 'Participant share marked as paid.', 'info')
    },
    [pushToast],
  )

  const settleSplitBill = useCallback(
    (billId: string) => {
      const bill = state.splitBills.find((b) => b.id === billId)
      if (!bill || bill.status === 'settled') return
      const now = formatTimeNow()
      setState((prev) => ({
        ...prev,
        splitBills: prev.splitBills.map((b) =>
          b.id === billId
            ? { ...b, status: 'settled', participants: b.participants.map((p) => ({ ...p, paid: true })) }
            : b,
        ),
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `Split Bill settled • ${bill.title}`,
            subtitle: now,
            timestamp: now,
            amountUsdc: bill.totalUsdc,
            type: 'split',
          },
          ...prev.activities,
        ],
      }))
      pushToast('Split bill settled!', `${bill.title} (${bill.totalUsdc.toFixed(2)} USDC) is now complete.`, 'success')
    },
    [state.splitBills, pushToast],
  )

  const toggleBusinessMode = useCallback(() => {
    setState((prev) => {
      const next = !prev.businessMode
      return { ...prev, businessMode: next }
    })
  }, [])

  const createBusinessCharge = useCallback(
    (itemSummary: string, amountUsdc: number, customerHandle: string) => {
      const handle = customerHandle.trim()
        ? customerHandle.startsWith('@')
          ? customerHandle.trim()
          : `@${customerHandle.trim()}`
        : '@walkin_student'
      const order: BusinessOrder = {
        id: `ord-${Date.now()}`,
        customerHandle: handle,
        itemSummary: itemSummary.trim(),
        amountUsdc,
        channel: state.isOfflineSimulated ? 'Offline QR' : 'Counter QR',
        status: 'paid',
        createdAt: 'Just now',
      }
      const now = formatTimeNow()
      setState((prev) => ({
        ...prev,
        usdcBalance: Number((prev.usdcBalance + amountUsdc).toFixed(2)),
        businessOrders: [order, ...prev.businessOrders],
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `Counter QR • ${order.itemSummary}`,
            subtitle: `${now} • ${handle}`,
            timestamp: now,
            amountUsdc,
            type: 'business',
          },
          ...prev.activities,
        ],
      }))
      pushToast('Counter payment received!', `+${amountUsdc.toFixed(2)} USDC from ${handle}.`, 'success')
    },
    [state.isOfflineSimulated, pushToast],
  )

  const completeBusinessOrder = useCallback(
    (orderId: string) => {
      setState((prev) => ({
        ...prev,
        businessOrders: prev.businessOrders.map((o) =>
          o.id === orderId ? { ...o, status: 'fulfilled' } : o,
        ),
      }))
      pushToast('Order fulfilled', 'Counter order marked as handed over.', 'success')
    },
    [pushToast],
  )

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }))
  }, [])

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }))
      pushToast('Profile saved', 'Your campus profile has been updated.', 'success')
    },
    [pushToast],
  )

  const resetDemoData = useCallback(() => {
    const fresh = makeDefaultState(user?.email, metaName)
    setState(fresh)
    pushToast('Demo data reset', 'Dashboard restored to default FUTMinna campus state.', 'info')
  }, [user?.email, metaName, pushToast])

  const unreadNotifications = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications],
  )

  const pendingOfflineItems = useMemo(
    () => state.offlineQueue.filter((q) => q.status === 'queued'),
    [state.offlineQueue],
  )

  const pendingOfflineCount = pendingOfflineItems.length
  const queuedOfflineTotal = useMemo(
    () => Number(pendingOfflineItems.reduce((sum, q) => sum + q.amountUsdc, 0).toFixed(2)),
    [pendingOfflineItems],
  )

  const value = useMemo<DashboardContextValue>(
    () => ({
      ...state,
      activeTab,
      setActiveTab,
      searchQuery,
      setSearchQuery,
      toasts,
      dismissToast,
      pushToast,
      unreadNotifications,
      pendingOfflineCount,
      queuedOfflineTotal,
      publishListing,
      deleteListing,
      buyListingWithEscrow,
      createCustomEscrow,
      confirmEscrowPickup,
      cancelEscrow,
      disputeEscrow,
      sendCampusUsdc,
      recordOnChainSolSend,
      receiveIncomingPayment,
      queueOfflinePayment,
      settleOfflineItem,
      settleAllOffline,
      updateOfflineReserve,
      toggleOfflineSimulation,
      createSplitBill,
      payMySplitShare,
      markParticipantPaid,
      settleSplitBill,
      toggleBusinessMode,
      createBusinessCharge,
      completeBusinessOrder,
      markAllNotificationsRead,
      updateProfile,
      resetDemoData,
    }),
    [
      state,
      activeTab,
      searchQuery,
      toasts,
      dismissToast,
      pushToast,
      unreadNotifications,
      pendingOfflineCount,
      queuedOfflineTotal,
      publishListing,
      deleteListing,
      buyListingWithEscrow,
      createCustomEscrow,
      confirmEscrowPickup,
      cancelEscrow,
      disputeEscrow,
      sendCampusUsdc,
      recordOnChainSolSend,
      receiveIncomingPayment,
      queueOfflinePayment,
      settleOfflineItem,
      settleAllOffline,
      updateOfflineReserve,
      toggleOfflineSimulation,
      createSplitBill,
      payMySplitShare,
      markParticipantPaid,
      settleSplitBill,
      toggleBusinessMode,
      createBusinessCharge,
      completeBusinessOrder,
      markAllNotificationsRead,
      updateProfile,
      resetDemoData,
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
