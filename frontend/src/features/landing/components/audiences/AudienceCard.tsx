import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Badge, Button, IconTile } from '@/components/ui'
import type { BadgeTone } from '@/components/ui/Badge'
import type { AudienceData } from '../../types'

interface AudienceToneClasses {
  root: string
  badge: BadgeTone
  title: string
  check: string
  bullet: string
}

const TONES: Record<AudienceData['tone'], AudienceToneClasses> = {
  light: {
    root: 'gradient-student border border-plug-100',
    badge: 'brand',
    title: 'text-ink',
    check: 'bg-plug-600 text-white',
    bullet: 'text-body',
  },
  dark: {
    root: 'gradient-business bg-navy-900',
    badge: 'onDark',
    title: 'text-white',
    check: 'bg-plug-500/20 text-plug-on-dark',
    bullet: 'text-white/90',
  },
}

interface AudienceCardProps {
  audience: AudienceData
}

export function AudienceCard({ audience }: AudienceCardProps) {
  const { tone, badge, title, bullets, stats, cta } = audience
  const styles = TONES[tone]

  return (
    <article className={cn('flex flex-col items-start gap-4 rounded-[22px] p-5 sm:p-8', styles.root)}>
      <Badge tone={styles.badge}>{badge}</Badge>

      <h3 className={cn('max-w-[480px] font-display text-[24px] font-semibold leading-[1.2] tracking-[-0.7px] sm:text-[30px] sm:tracking-[-1px]', styles.title)}>
        {title}
      </h3>

      <ul className="flex flex-col gap-2.5">
        {bullets.map((text) => (
          <li key={text} className="flex items-center gap-3">
            <IconTile icon={Check} size={13} strokeWidth={3} className={cn('size-6 rounded-full', styles.check)} />
            <span className={cn('text-base font-medium', styles.bullet)}>{text}</span>
          </li>
        ))}
      </ul>

      {stats && (
        <dl className="flex flex-wrap gap-2 sm:gap-3">
          {stats.map(({ label, value }) => (
            <div key={label} className="flex flex-col gap-1 rounded-xl border border-white/10 bg-white/[0.07] px-3.5 py-2.5">
              <dt className="text-xs text-white/60">{label}</dt>
              <dd className="font-display text-[17px] font-bold text-white">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="pt-1.5">
        <Button href={cta.href}>{cta.label}</Button>
      </div>
    </article>
  )
}