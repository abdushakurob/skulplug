import type { ListingCategory } from './types'

// Matches the exchange rate in the SkulPlug dashboard designs (125 USDC = ₦198,750 => ₦1,590/USDC)
export const NGN_PER_USDC = 1590
export const SOLANA_EXPLORER_BASE = 'https://explorer.solana.com'

export function formatUsdc(amount: number, showSign = false): string {
  const abs = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  if (!showSign) return `${abs} USDC`
  return `${amount >= 0 ? '+' : '-'}${abs} USDC`
}

export function formatNgnFromUsdc(amountUsdc: number): string {
  const ngn = Math.round(Math.abs(amountUsdc) * NGN_PER_USDC)
  return `₦${ngn.toLocaleString('en-US')}`
}

export function formatSol(sol: number | null): string {
  if (sol === null) return '0.00'
  return sol.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  })
}

export function shortenAddress(address: string, chars = 4): string {
  if (!address || address.length <= chars * 2 + 2) return address
  return `${address.slice(0, chars)}…${address.slice(-chars)}`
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
  if (parts.length <= 1) return parts[0] || 'Student'
  return `${parts[0]} ${parts[1][0]}.`
}

export function formatTimeNow(): string {
  const now = new Date()
  return `Today, ${now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`
}

export const CATEGORY_STYLES: Record<
  ListingCategory,
  { bg: string; iconColor: string; labelColor: string }
> = {
  Textbooks: {
    bg: 'bg-[#fff2e8]',
    iconColor: 'text-[#d9481f]',
    labelColor: 'text-[#e0401a]',
  },
  Electronics: {
    bg: 'bg-[#eef1fd]',
    iconColor: 'text-[#3955c6]',
    labelColor: 'text-[#e0401a]',
  },
  Tutoring: {
    bg: 'bg-[#e6f9ef]',
    iconColor: 'text-[#0e9f6e]',
    labelColor: 'text-[#e0401a]',
  },
  'Design gigs': {
    bg: 'bg-[#f4ecfe]',
    iconColor: 'text-[#8b35d6]',
    labelColor: 'text-[#e0401a]',
  },
  'Dorm gear': {
    bg: 'bg-[#e9f5fe]',
    iconColor: 'text-[#1c7ed6]',
    labelColor: 'text-[#e0401a]',
  },
}

/**
 * Generates a deterministic 21x21 QR-like matrix (with authentic finder patterns)
 * for visual payment request & counter QR codes.
 */
export function generateQrMatrix(seed: string, size = 21): boolean[][] {
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false))

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const border = r === 0 || r === 6 || c === 0 || c === 6
        const center = r >= 2 && r <= 4 && c >= 2 && c <= 4
        grid[r0 + r][c0 + c] = border || center
      }
    }
  }

  drawFinder(0, 0)
  drawFinder(0, size - 7)
  drawFinder(size - 7, 0)

  const inFinder = (r: number, c: number) =>
    (r < 8 && c < 8) || (r < 8 && c >= size - 8) || (r >= size - 8 && c < 8)

  let hash = 2166136261
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (inFinder(r, c)) continue
      hash ^= (r * 31 + c * 17) & 0xff
      hash = Math.imul(hash, 16777619)
      grid[r][c] = (hash >>> 0) % 3 !== 0
    }
  }

  return grid
}
