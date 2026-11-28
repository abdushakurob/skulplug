import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Section, SectionHeader } from '@/components/ui'
import { FAQ } from '../data/faq'

export function FaqSection() {
  const { id, badge, title, description, items } = FAQ
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null)

  return (
    <Section
      id={id}
      className="bg-white"
      containerClassName="flex flex-col gap-8 py-12 sm:py-16 xl:flex-row xl:items-start xl:justify-between xl:gap-14 xl:py-18"
    >
      <SectionHeader
        align="left"
        badge={badge}
        title={title}
        description={description}
        className="w-full xl:w-[440px] xl:shrink-0"
      />

      <div className="flex w-full flex-col gap-2 xl:flex-1">
        {items.map((item) => {
          const isOpen = openId === item.id

          return (
            <div
              key={item.id}
              className={cn(
                'rounded-2xl border px-5 py-4 transition-colors',
                isOpen ? 'border-plug-100 bg-[#fff8f5]' : 'border-border bg-white',
              )}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full items-center justify-between gap-4 text-left"
              >
                <span className="font-display text-lg font-semibold text-ink">{item.question}</span>
                <span
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-full transition-colors',
                    isOpen ? 'bg-plug-600 text-white' : 'bg-surface text-ink',
                  )}
                >
                  {isOpen ? <Minus size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
                </span>
              </button>

              {isOpen && <p className="mt-2 text-base leading-[1.6] text-muted">{item.answer}</p>}
            </div>
          )
        })}
      </div>
    </Section>
  )
}
