import { ArrowRight } from 'lucide-react'
import { SECTION_IDS } from '@/config/navigation'
import { cn } from '@/lib/cn'
import { IconTile, Section, SectionHeader } from '@/components/ui'
import { CATEGORIES } from '../data/categories'
import type { CategoryTone } from '../types'

const CATEGORY_TONES: Record<CategoryTone, string> = {
  product: 'bg-plug-50 text-plug-600',
  service: 'bg-accent-services-bg text-accent-services',
}

export function CategoriesSection() {
  const { badge, title, cta, items } = CATEGORIES

  return (
    <Section id={SECTION_IDS.categories} className="bg-surface" containerClassName="py-12 sm:py-16 xl:py-18">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeader align="left" badge={badge} title={title} titleClassName="max-w-[560px]" />
        <a
          href={cta.href}
          className="inline-flex items-center gap-1.5 self-start text-[15px] font-semibold text-plug-700 transition-colors hover:text-plug-800 sm:self-auto"
        >
          {cta.label}
          <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:mt-8 xl:grid-cols-4 xl:gap-5">
        {items.map(({ id, tone, icon, title: itemTitle, description }) => (
          <article key={id} className="flex items-start gap-3 rounded-2xl border bg-white p-4">
            <IconTile icon={icon} size={24} className={cn('size-[52px] rounded-[14px]', CATEGORY_TONES[tone])} />
            <div className="flex flex-col gap-1">
              <h3 className="font-display text-[17px] font-semibold text-ink">{itemTitle}</h3>
              <p className="text-sm leading-[1.45] text-muted">{description}</p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  )
}
