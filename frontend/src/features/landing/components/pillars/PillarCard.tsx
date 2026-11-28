import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { IconTile } from '@/components/ui'
import { PILLAR_TONES } from '../../lib/pillarTones'
import type { Pillar } from '../../types'

interface PillarCardProps {
  pillar: Pillar
}

export function PillarCard({ pillar }: PillarCardProps) {
  const { tone, icon, previews, label, title, description, cta } = pillar
  const styles = PILLAR_TONES[tone]

  return (
    <article className="flex h-full flex-col rounded-2xl border bg-white p-2 shadow-pillar">
      <div className={cn('pillar-visual flex flex-col items-center gap-2.5 rounded-xl px-4 py-5', styles.visual)}>
        <IconTile icon={icon} size={26} className={cn('size-14 rounded-2xl bg-white shadow-float', styles.icon)} />
        {previews.map((text) => (
          <span
            key={text}
            className={cn('rounded-full border bg-white px-3 py-[7px] text-xs font-medium text-body', styles.chip)}
          >
            {text}
          </span>
        ))}
      </div>

      <div className="flex flex-1 flex-col items-start gap-2 px-3.5 pb-3 pt-4">
        <span
          className={cn(
            'rounded-full px-2.5 py-[5px] text-[11px] font-semibold uppercase tracking-[1.4px]',
            styles.label,
          )}
        >
          {label}
        </span>
        <h3 className="font-display text-[21px] font-semibold tracking-[-0.6px] text-ink">{title}</h3>
        <p className="text-[15px] leading-[1.6] text-muted">{description}</p>
        <a
          href={cta.href}
          className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-plug-700 transition-colors hover:text-plug-800"
        >
          {cta.label}
          <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>
    </article>
  )
}