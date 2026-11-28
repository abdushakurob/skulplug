import { useId } from 'react'
import { cn } from '@/lib/cn'

export type LogoTone = 'light' | 'dark'

interface SkulPlugMarkProps {
  tone?: LogoTone
  animated?: boolean
  className?: string
}

export function SkulPlugMark({
  tone = 'light',
  animated = false,
  className,
}: SkulPlugMarkProps) {
  const uid = useId().replace(/:/g, '')
  const filterId = `skulplug-liquid-${uid}`

  const navyFill = tone === 'dark' ? '#f8fafc' : '#071b4a'
  const orangeFill = tone === 'dark' ? '#ff6b3d' : '#ea460d'

  return (
    <svg
      viewBox="0 0 120 102"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('overflow-visible', className)}
    >
      {animated && (
        <defs>
          <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.028 0.045"
              numOctaves="2"
              seed="7"
              result="noise"
            >
              <animate
                attributeName="baseFrequency"
                values="0.025 0.04;0.042 0.022;0.025 0.04"
                dur="4.2s"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="2.4"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      )}

      <g filter={animated ? `url(#${filterId})` : undefined}>
        {/* Graduation cap (mortarboard) */}
        <path
          className={animated ? 'skulplug-liquid-cap' : undefined}
          d="M60 7.5C61.8 7.5 63.5 7.9 65.1 8.7L105.2 26.8C108.9 28.5 108.9 33.7 105.2 35.4L84.5 44.5C83.7 44.8 82.8 44.4 82.5 43.6C81.2 40.3 78.6 38.4 74.8 38.4H45.2C41.4 38.4 38.8 40.3 37.5 43.6C37.2 44.4 36.3 44.8 35.5 44.5L14.8 35.4C11.1 33.7 11.1 28.5 14.8 26.8L54.9 8.7C56.5 7.9 58.2 7.5 60 7.5Z"
          fill={navyFill}
        />

        {/* Dangling tassel (stem + bead + bell) */}
        <g className={animated ? 'skulplug-liquid-tassel' : undefined}>
          <rect x="19.2" y="33.5" width="4.6" height="23" rx="2.3" fill={orangeFill} />
          <circle cx="21.5" cy="57.5" r="4.4" fill={orangeFill} />
          <path
            d="M17.8 60.5C18.1 59.3 19.2 58.5 20.4 58.5H22.6C23.8 58.5 24.9 59.3 25.2 60.5L27.9 74.2C28.4 76.7 26.5 79 23.9 79H19.1C16.5 79 14.6 76.7 15.1 74.2L17.8 60.5Z"
            fill={orangeFill}
          />
        </g>

        {/* Left plug prong */}
        <rect
          className={animated ? 'skulplug-liquid-prong-left' : undefined}
          x="45.8"
          y="22.5"
          width="9.4"
          height="19"
          rx="4.7"
          fill={orangeFill}
        />

        {/* Right plug prong */}
        <rect
          className={animated ? 'skulplug-liquid-prong-right' : undefined}
          x="64.8"
          y="22.5"
          width="9.4"
          height="19"
          rx="4.7"
          fill={orangeFill}
        />

        {/* Left curved arm of plug shield */}
        <path
          className={animated ? 'skulplug-liquid-arm-left' : undefined}
          d="M35.5 42.2C38.4 42.2 40.8 44.5 41 47.4C41.4 54.6 41.3 61.5 42.5 66.2C44.2 73 49.4 77.6 55.6 80.2C57.6 81 58.6 83.2 57.9 85.2L57.2 87.3C56.5 89.4 54.2 90.5 52.1 89.8C41.2 86.1 33.4 77.5 31.3 65.5C30.4 60.2 30.5 52.4 30.8 46.8C31 44.2 33 42.2 35.5 42.2Z"
          fill={navyFill}
        />

        {/* Right curved arm of plug shield */}
        <path
          className={animated ? 'skulplug-liquid-arm-right' : undefined}
          d="M84.5 42.2C81.6 42.2 79.2 44.5 79 47.4C78.6 54.6 78.7 61.5 77.5 66.2C75.8 73 70.6 77.6 64.4 80.2C62.4 81 61.4 83.2 62.1 85.2L62.8 87.3C63.5 89.4 65.8 90.5 67.9 89.8C78.8 86.1 86.6 77.5 88.7 65.5C89.6 60.2 89.5 52.4 89.2 46.8C89 44.2 87 42.2 84.5 42.2Z"
          fill={navyFill}
        />

        {/* Center dollar sign */}
        <g className={animated ? 'skulplug-liquid-dollar' : undefined}>
          <path
            d="M60 46.5V75.5"
            stroke={orangeFill}
            strokeWidth="5.4"
            strokeLinecap="round"
          />
          <path
            d="M67.2 54.4C67.2 51.6 64.1 49.8 60.1 49.8C55.9 49.8 53 51.8 53 54.6C53 57.7 56.1 59.1 60.3 60C64.6 61 67.8 62.5 67.8 66C67.8 69.3 64.4 71.5 59.9 71.5C55.4 71.5 52.3 69.5 52.1 66.4"
            stroke={orangeFill}
            strokeWidth="5.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  )
}
