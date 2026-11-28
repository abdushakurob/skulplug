import type { IconTone } from '../types'

/** Tinted icon-circle colors, shared by phone activity rows and floating toasts. */
export const ICON_TONES: Record<IconTone, string> = {
  success: 'bg-success-bg text-success',
  brand: 'bg-plug-100 text-plug-600',
  pending: 'bg-pending-bg text-pending',
}