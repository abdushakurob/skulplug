import { useId } from 'react'
import { cn } from '@/lib/cn'
import { SkulPlugMark } from './SkulPlugMark'

interface LoadingScreenProps {
  message?: string
  fullScreen?: boolean
  className?: string
}

export function LoadingScreen({
  message = 'Plugging you in...',
  fullScreen = true,
  className,
}: LoadingScreenProps) {
  const uid = useId().replace(/:/g, '')
  const gooId = `skulplug-goo-${uid}`

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={message}
      className={cn(
        'gradient-hero relative flex flex-col items-center justify-center overflow-hidden px-6',
        fullScreen ? 'min-h-screen w-full' : 'min-h-[320px] w-full py-12',
        className,
      )}
    >
      {/* Ambient morphing liquid aura blobs */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="skulplug-liquid-blob absolute size-72 rounded-full bg-plug-500/12 blur-3xl" />
        <div className="skulplug-liquid-blob-alt absolute size-64 rounded-full bg-navy-900/10 blur-3xl" />
      </div>

      {/* Liquid logo assembly */}
      <div className="relative z-10 flex flex-col items-center gap-5">
        <div className="relative flex items-center justify-center">
          {/* Gooey liquid droplets orbiting the mark */}
          <svg
            viewBox="0 0 180 180"
            className="pointer-events-none absolute -inset-7 size-[calc(100%+3.5rem)] overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <filter id={gooId}>
                <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="blur" />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
                  result="goo"
                />
                <feBlend in="SourceGraphic" in2="goo" />
              </filter>
            </defs>
            <g filter={`url(#${gooId})`} opacity="0.22">
              <circle cx="52" cy="54" r="11" fill="#ea460d">
                <animate attributeName="cx" values="52;68;46;52" dur="3.8s" repeatCount="indefinite" />
                <animate attributeName="cy" values="54;40;62;54" dur="3.8s" repeatCount="indefinite" />
                <animate attributeName="r" values="11;14;9;11" dur="3.8s" repeatCount="indefinite" />
              </circle>
              <circle cx="128" cy="58" r="10" fill="#071b4a">
                <animate attributeName="cx" values="128;114;134;128" dur="4.1s" repeatCount="indefinite" />
                <animate attributeName="cy" values="58;44;70;58" dur="4.1s" repeatCount="indefinite" />
                <animate attributeName="r" values="10;13;8;10" dur="4.1s" repeatCount="indefinite" />
              </circle>
              <circle cx="90" cy="132" r="12" fill="#ea460d">
                <animate attributeName="cx" values="90;104;76;90" dur="3.4s" repeatCount="indefinite" />
                <animate attributeName="cy" values="132;122;136;132" dur="3.4s" repeatCount="indefinite" />
                <animate attributeName="r" values="12;9;14;12" dur="3.4s" repeatCount="indefinite" />
              </circle>
            </g>
          </svg>

          {/* Liquid animated SkulPlug icon */}
          <SkulPlugMark
            animated
            className="relative h-28 w-32 drop-shadow-[0_14px_28px_rgba(7,27,74,0.12)]"
          />
        </div>

        {/* Liquid wordmark + wave bar */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-baseline font-display text-[34px] font-bold tracking-[-1px]">
            <span className="skulplug-liquid-word inline-block text-navy-900">Skul</span>
            <span className="skulplug-liquid-word-delayed inline-block text-plug-600">Plug</span>
          </div>

          <div className="relative h-1.5 w-36 overflow-hidden rounded-full bg-navy-900/10">
            <div className="skulplug-liquid-bar absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-navy-900 via-plug-600 to-plug-500" />
          </div>

          <p className="text-sm font-medium tracking-[-0.1px] text-muted">{message}</p>
        </div>
      </div>
    </div>
  )
}
