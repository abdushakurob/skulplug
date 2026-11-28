import { Link } from 'react-router-dom'
import { Plug } from 'lucide-react'
import { cn } from '@/lib/cn'
import { IconTile } from '@/components/ui'

type LogoTone = 'light' | 'dark'

interface LogoProps {
  tone?: LogoTone
  className?: string
}

const WORDMARK_TONES: Record<LogoTone, string> = {
  light: 'text-ink',
  dark: 'text-white',
}

export function Logo({ tone = 'light', className }: LogoProps) {
  return (
    <Link to="/" className={cn('flex items-center gap-2.5', className)} aria-label="SkulPlug home">
      <IconTile
        icon={Plug}
        size={18}
        className="size-8.5 rounded-[10px] bg-plug-600 text-white shadow-tile"
      />
      <span className={cn('font-display text-[21px] font-bold tracking-[-0.6px]', WORDMARK_TONES[tone])}>
        SkulPlug
      </span>
    </Link>
  )
}
