import { cn } from '@/lib/cn'
import { Badge, type BadgeTone } from './Badge'

type Align = 'center' | 'left'
type Tone = 'light' | 'dark'

interface SectionHeaderProps {
  badge?: string
  title: string
  description?: string
  align?: Align
  tone?: Tone
  className?: string
  titleClassName?: string
  descriptionClassName?: string
}

const ALIGN: Record<Align, string> = {
  center: 'items-center text-center',
  left: 'items-start text-left',
}

const TONES: Record<Tone, { badge: BadgeTone; title: string; description: string }> = {
  light: { badge: 'brand', title: 'text-ink', description: 'text-muted' },
  dark: { badge: 'onDark', title: 'text-white', description: 'text-white/[0.72]' },
}

export function SectionHeader({
  badge,
  title,
  description,
  align = 'center',
  tone = 'light',
  className,
  titleClassName,
  descriptionClassName,
}: SectionHeaderProps) {
  const styles = TONES[tone]

  return (
    <div className={cn('flex flex-col gap-3', ALIGN[align], className)}>
      {badge && <Badge tone={styles.badge}>{badge}</Badge>}
      <h2
        className={cn(
          'font-display text-[32px] font-medium leading-[1.12] tracking-[-1px] sm:text-[38px] sm:tracking-[-1.4px] lg:text-[46px] lg:tracking-[-1.84px]',
          styles.title,
          titleClassName,
        )}
      >
        {title}
      </h2>
      {description && (
        <p className={cn('text-lg leading-[1.6]', styles.description, descriptionClassName)}>
          {description}
        </p>
      )}
    </div>
  )
}