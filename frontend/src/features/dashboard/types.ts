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
  sellerId: string
  title: string
  category: ListingCategory
  campus: CampusLocation
  priceSol: number
  sellerHandle: string
  sellerName: string
  sellerWallet: string
  description: string
  isService: boolean
  isMine: boolean
  createdAt: string
}

export type EscrowStep = 1 | 2 | 3 | 4 // 1: Listed, 2: Agreed, 3: In Escrow, 4: Meet & Release
export type EscrowStatus = 'active' | 'released' | 'refunded' | 'disputed'

export interface EscrowItem {
  id: string
  listingId?: string
  title: string
  amountSol: number
  sellerHandle: string
  sellerWallet: string
  buyerHandle: string
  buyerWallet: string
  campus: CampusLocation
  step: EscrowStep
  status: EscrowStatus
  txSignature?: string
  createdAt: string
}

export interface OfflinePaymentItem {
  id: string
  payerWallet: string
  recipientWallet: string
  merchant: string
  location: string
  amountSol: number
  memo: string
  voucherSignature?: string
  status: 'queued' | 'settling' | 'settled'
  txSignature?: string
  createdAt: string
}

export interface SplitParticipant {
  id: string
  name: string
  handle: string
  walletAddress?: string
  shareSol: number
  paid: boolean
  txSignature?: string
  isMe?: boolean
}

export interface SplitBill {
  id: string
  title: string
  category: string
  totalSol: number
  creatorHandle: string
  creatorWallet: string
  status: 'open' | 'settled'
  participants: SplitParticipant[]
  createdAt: string
}

export interface BusinessOrder {
  id: string
  customerHandle: string
  itemSummary: string
  amountSol: number
  channel: 'Counter QR' | 'Offline QR' | 'Escrow Order'
  status: 'pending' | 'paid' | 'fulfilled'
  txSignature?: string
  createdAt: string
}

export interface UserProfile {
  fullName: string
  handle: string
  university: string
  campus: CampusLocation
  department: string
  businessMode: boolean
  offlineReserveSol: number
}

export interface ToastMessage {
  id: string
  title: string
  description?: string
  tone: 'success' | 'error' | 'info'
  explorerUrl?: string
}
