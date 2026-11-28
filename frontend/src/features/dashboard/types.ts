export type DashboardTab =
  | 'overview'
  | 'marketplace'
  | 'services'
  | 'escrow'
  | 'split-bills'
  | 'offline-pay'
  | 'settings'

export type ListingCategory =
  | 'Textbooks'
  | 'Dorm gear'
  | 'Electronics'
  | 'Tutoring'
  | 'Design gigs'

export type CampusLocation = 'Gidan Kwano' | 'Bosso'

export interface Listing {
  id: string
  title: string
  category: ListingCategory
  campus: CampusLocation
  priceUsdc: number
  sellerHandle: string
  sellerName: string
  description: string
  isService: boolean
  isMine?: boolean
  createdAt: string
}

export type EscrowStep = 1 | 2 | 3 | 4 // 1: Listed, 2: Agreed, 3: In Escrow, 4: Meet & Release

export type EscrowStatus = 'active' | 'released' | 'refunded' | 'disputed'

export interface EscrowItem {
  id: string
  title: string
  amountUsdc: number
  sellerHandle: string
  buyerHandle: string
  campus: CampusLocation
  step: EscrowStep
  status: EscrowStatus
  createdAt: string
  txSignature?: string
}

export interface OfflineQueueItem {
  id: string
  merchant: string
  location: string
  amountUsdc: number
  method: string
  createdAt: string
  status: 'queued' | 'settling' | 'settled'
  txSignature?: string
}

export type ActivityType =
  | 'received'
  | 'sent'
  | 'escrow'
  | 'offline'
  | 'split'
  | 'business'
  | 'onchain'

export interface ActivityItem {
  id: string
  title: string
  subtitle: string
  timestamp: string
  amountUsdc: number // positive for incoming, negative for outgoing
  type: ActivityType
  txSignature?: string
}

export interface SplitParticipant {
  id: string
  name: string
  handle: string
  shareUsdc: number
  paid: boolean
  isMe?: boolean
}

export interface SplitBill {
  id: string
  title: string
  category: string
  totalUsdc: number
  createdBy: string
  createdAt: string
  status: 'open' | 'settled'
  participants: SplitParticipant[]
}

export interface BusinessOrder {
  id: string
  customerHandle: string
  itemSummary: string
  amountUsdc: number
  channel: 'Counter QR' | 'Offline QR' | 'Escrow Order'
  status: 'pending' | 'paid' | 'fulfilled'
  createdAt: string
}

export interface NotificationItem {
  id: string
  title: string
  detail: string
  time: string
  read: boolean
  tone: 'success' | 'warning' | 'info'
}

export interface UserProfile {
  fullName: string
  handle: string
  university: string
  campusShort: string
  campus: CampusLocation
  department: string
}

export interface ToastMessage {
  id: string
  title: string
  description?: string
  tone: 'success' | 'error' | 'info'
}
