import { FOOTER_COLUMNS, FOOTER_LEGAL, FOOTER_TAGLINE } from '@/config/footer'
import { Container } from '@/components/ui'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="bg-navy-900 pb-8 pt-14 text-white">
      <Container className="flex flex-col gap-10">
        <div className="flex items-start justify-between">
          <div className="flex w-[300px] flex-col gap-4">
            <Logo tone="dark" />
            <p className="text-[15px] leading-[1.6] text-white/[0.65]">{FOOTER_TAGLINE}</p>
          </div>

          <div className="flex gap-[72px]">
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

        <div className="flex items-center justify-between border-t border-white/10 pt-6 text-sm text-white/50">
          <p>{FOOTER_LEGAL.copyright}</p>
          <p>{FOOTER_LEGAL.network}</p>
        </div>
      </Container>
    </footer>
  )
}
