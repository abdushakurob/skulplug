import { PublicKey } from '@solana/web3.js'
import type { ListingCategory } from './types'

export const SOLANA_EXPLORER_BASE = 'https://explorer.solana.com'

export function formatSol(amount: number | null | undefined, maxDecimals = 4): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '0'
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: amount > 0 && amount < 0.01 ? 4 : 2,
    maximumFractionDigits: maxDecimals,
  })
}

export function formatSolWithUnit(amount: number | null | undefined): string {
  return `${formatSol(amount)} SOL`
}

export function shortenAddress(address: string, chars = 4): string {
  if (!address || address.length <= chars * 2 + 2) return address
  return `${address.slice(0, chars)}…${address.slice(-chars)}`
}

export function isValidSolanaAddress(value: string): boolean {
  try {
    new PublicKey(value.trim())
    return true
  } catch {
    return false
  }
}

export function explorerAddressUrl(address: string): string {
  return `${SOLANA_EXPLORER_BASE}/address/${address}?cluster=devnet`
}

export function explorerTxUrl(signature: string): string {
  return `${SOLANA_EXPLORER_BASE}/tx/${signature}?cluster=devnet`
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'SP'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export function formatShortName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length <= 1) return parts[0] || 'Account'
  return `${parts[0]} ${parts[1][0]}.`
}

export function formatRelativeDate(iso: string): string {
  try {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return iso
    const diffMs = Date.now() - date.getTime()
    const mins = Math.floor(diffMs / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch {
    return iso
  }
}

export const CATEGORY_STYLES: Record<
  ListingCategory,
  { bg: string; iconColor: string; ring: string }
> = {
  Textbooks: {
    bg: 'bg-[#fff2e8]',
    iconColor: 'text-[#d9481f]',
    ring: 'ring-[#ffd8c2]',
  },
  Electronics: {
    bg: 'bg-[#eef1fd]',
    iconColor: 'text-[#3955c6]',
    ring: 'ring-[#d7dffa]',
  },
  Tutoring: {
    bg: 'bg-[#e6f9ef]',
    iconColor: 'text-[#0e9f6e]',
    ring: 'ring-[#c4f0d8]',
  },
  'Design gigs': {
    bg: 'bg-[#f4ecfe]',
    iconColor: 'text-[#8b35d6]',
    ring: 'ring-[#e3cffd]',
  },
  'Dorm gear': {
    bg: 'bg-[#e9f5fe]',
    iconColor: 'text-[#1c7ed6]',
    ring: 'ring-[#c9e6fc]',
  },
}

export interface ParsedSolanaPayUri {
  recipient: string
  amount?: number
  label?: string
  message?: string
  memo?: string
}

/**
 * Builds a real Solana Pay Transfer Request URI (https://docs.solanapay.com/spec)
 * compatible with Phantom Mobile, Solflare, Backpack, and SkulPlug QR Scanner.
 */
export function buildSolanaPayUri(params: {
  recipient: string
  amount?: number
  label?: string
  message?: string
  memo?: string
}): string {
  const query = new URLSearchParams()
  if (params.amount && params.amount > 0) {
    query.set('amount', Number(params.amount.toFixed(6)).toString())
  }
  if (params.label?.trim()) query.set('label', params.label.trim())
  if (params.message?.trim()) query.set('message', params.message.trim())
  if (params.memo?.trim()) query.set('memo', params.memo.trim())
  const qs = query.toString()
  return `solana:${params.recipient.trim()}${qs ? `?${qs}` : ''}`
}

/**
 * Parses a Solana Pay URI (`solana:<pubkey>?amount=...&label=...&memo=...`),
 * a SkulPlug offline JSON voucher, or a raw Solana public key.
 */
export function parseSolanaPayUri(raw: string): ParsedSolanaPayUri | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  // 1. Raw Solana public key
  if (isValidSolanaAddress(trimmed)) {
    return { recipient: trimmed }
  }

  // 2. JSON payload (e.g., SkulPlug offline QR voucher)
  if (trimmed.startsWith('{')) {
    try {
      const obj = JSON.parse(trimmed) as Record<string, unknown>
      const recipient = String(obj.recipient ?? obj.recipientWallet ?? obj.to ?? '').trim()
      if (!isValidSolanaAddress(recipient)) return null
      const amount = obj.amount !== undefined ? Number(obj.amount) : undefined
      return {
        recipient,
        amount: amount && !Number.isNaN(amount) && amount > 0 ? amount : undefined,
        label: obj.merchant ? String(obj.merchant) : obj.label ? String(obj.label) : undefined,
        message: obj.location ? String(obj.location) : undefined,
        memo: obj.memo ? String(obj.memo) : undefined,
      }
    } catch {
      return null
    }
  }

  // 3. Standard Solana Pay URI: solana:<address>?amount=...&label=...
  if (trimmed.toLowerCase().startsWith('solana:')) {
    const withoutScheme = trimmed.slice('solana:'.length)
    const [addressPart, queryPart = ''] = withoutScheme.split('?')
    const recipient = addressPart.trim()
    if (!isValidSolanaAddress(recipient)) return null
    const params = new URLSearchParams(queryPart)
    const amountRaw = params.get('amount')
    const amount = amountRaw ? Number.parseFloat(amountRaw) : undefined
    return {
      recipient,
      amount: amount && !Number.isNaN(amount) && amount > 0 ? amount : undefined,
      label: params.get('label') ?? undefined,
      message: params.get('message') ?? undefined,
      memo: params.get('memo') ?? undefined,
    }
  }

  return null
}
