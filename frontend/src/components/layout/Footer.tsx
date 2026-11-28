import { FOOTER_COLUMNS, FOOTER_LEGAL, FOOTER_TAGLINE } from '@/config/footer'
import { Container } from '@/components/ui'
import { motion } from 'motion/react'
import { sectionFadeVariants } from '@/lib/motion'
import { Logo } from './Logo'

export function Footer() {
  return (
    <motion.footer
      variants={sectionFadeVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      className="bg-navy-900 pb-6 pt-10 text-white sm:pb-8 sm:pt-14"
    >
      <Container className="flex flex-col gap-8 sm:gap-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex w-full max-w-[300px] flex-col gap-4">
            <Logo tone="dark" />
            <p className="text-[15px] leading-[1.6] text-white/[0.65]">{FOOTER_TAGLINE}</p>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 sm:gap-10 lg:gap-[72px]">
            {FOOTER_COLUMNS.map(({ title, links }) => (
              <div key={title} className="flex flex-col gap-3">
                <h3 className="text-xs font-semibold uppercase tracking-[1.2px] text-white/50">{title}</h3>
                <ul className="flex flex-col gap-3">
                  {links.map(({ label, href }) => (
                    <li key={label}>
                      <a href={href} className="text-[15px] text-white/80 transition-colors hover:text-white">
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 pt-5 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between sm:pt-6">
          <p>{FOOTER_LEGAL.copyright}</p>
          <p>{FOOTER_LEGAL.network}</p>
        </div>
      </Container>
    </motion.footer>
  )
}
