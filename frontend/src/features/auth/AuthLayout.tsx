import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { Badge } from '@/components/ui'
import { Logo } from '@/components/layout/Logo'

interface AuthLayoutProps {
  title: string
  subtitle: string
  footerNote: string
  panelBadge: string
  panelTitle: string
  panelDescription: string
  panelPreview: ReactNode
  panelTrust: string[]
  children: ReactNode
}

export function AuthLayout({
  title,
  subtitle,
  footerNote,
  panelBadge,
  panelTitle,
  panelDescription,
  panelPreview,
  panelTrust,
  children,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex flex-1 flex-col justify-between px-12 py-8 lg:px-20">
        <div className="mx-auto flex w-full max-w-[640px] items-center justify-between">
          <Logo />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to home
          </Link>
        </div>

        <div className="mx-auto my-10 w-full max-w-[420px]">
          <div className="mb-6 flex flex-col gap-2">
            <h1 className="font-display text-[34px] font-semibold leading-[1.15] tracking-[-1px] text-ink">
              {title}
            </h1>
            <p className="text-base leading-[1.55] text-muted">{subtitle}</p>
          </div>

          {children}
        </div>

        <p className="mx-auto w-full max-w-[640px] text-center text-xs text-[#94a3b8]">{footerNote}</p>
      </div>

      <aside className="gradient-business hidden w-[560px] shrink-0 flex-col justify-center gap-10 bg-navy-900 px-16 py-12 xl:flex xl:w-[640px]">
        <div className="flex flex-col items-start gap-[18px]">
          <Badge tone="onDark">{panelBadge}</Badge>
          <h2 className="font-display text-[42px] font-medium leading-[1.12] tracking-[-1.5px] text-white">
            {panelTitle}
          </h2>
          <p className="max-w-[470px] text-[17px] leading-[1.6] text-white/[0.72]">{panelDescription}</p>
        </div>

        {panelPreview}

        <ul className="flex flex-wrap gap-6">
          {panelTrust.map((item) => (
            <li key={item} className="flex items-center gap-2 text-sm font-medium text-white/90">
              <span className="flex size-5 items-center justify-center rounded-full bg-plug-500/20 text-plug-on-dark">
                <Check size={12} strokeWidth={3} aria-hidden="true" />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
