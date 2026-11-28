import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useDashboard } from '../store'
import type { ToastMessage } from '../types'

function ToneIcon({ tone }: { tone: ToastMessage['tone'] }) {
  switch (tone) {
    case 'success':
      return <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
    case 'error':
      return <AlertCircle className="h-4 w-4 shrink-0 text-plug-600" />
    case 'info':
      return <Info className="h-4 w-4 shrink-0 text-navy-800" />
  }
}

export function ToastStack() {
  const { toasts, dismissToast } = useDashboard()

  if (toasts.length === 0) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed right-5 bottom-5 z-50 flex w-[calc(100%-40px)] max-w-sm flex-col gap-2.5"
    >
      {toasts.map((toast) => {
        const borderTone =
          toast.tone === 'error'
            ? 'border-plug-200'
            : toast.tone === 'success'
              ? 'border-success/25'
              : 'border-border-strong'

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border bg-white/95 p-3.5 shadow-float backdrop-blur-md transition-all ${borderTone}`}
          >
            <div className="mt-0.5">
              <ToneIcon tone={toast.tone} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug text-ink">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-muted">{toast.description}</p>
              )}
              {toast.explorerUrl && (
                <a
                  href={toast.explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center text-xs font-semibold text-plug-600 underline underline-offset-2 hover:text-plug-700"
                >
                  View on Solana Explorer ↗
                </a>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
