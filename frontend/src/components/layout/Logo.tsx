import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { SkulPlugMark, type LogoTone } from './SkulPlugMark'

interface LogoProps {
  tone?: LogoTone
  className?: string
  markClassName?: string
}

const SKUL_TONES: Record<LogoTone, string> = {
  light: 'text-navy-900',
  dark: 'text-white',
}

const PLUG_TONES: Record<LogoTone, string> = {
  light: 'text-plug-600',
  dark: 'text-plug-on-dark',
}

export function Logo({ tone = 'light', className, markClassName }: LogoProps) {
  return (
    <Link to="/" className={cn('flex items-center gap-2.5', className)} aria-label="SkulPlug home">
      <SkulPlugMark tone={tone} className={cn('h-9 w-10 shrink-0', markClassName)} />
      <span className="font-display text-[21px] font-bold tracking-[-0.6px]">
        <span className={SKUL_TONES[tone]}>Skul</span>
        <span className={PLUG_TONES[tone]}>Plug</span>
      </span>
    </Link>
  )
}
