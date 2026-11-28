import { Link } from 'react-router-dom'
import { NAV_ACTIONS, NAV_LINKS } from '@/config/navigation'
import { Button, Container } from '@/components/ui'
import { Logo } from './Logo'

export function Navbar() {
  return (
    <header className="border-b bg-white">
      <Container className="flex items-center justify-between py-4.5">
        <Logo />

        <nav aria-label="Primary" className="flex gap-9 text-[15px] font-medium text-ink/[0.78]">
          {NAV_LINKS.map(({ label, href }) => (
            <a key={label} href={href} className="transition-colors hover:text-ink">
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-5.5">
          <Link to={NAV_ACTIONS.signIn.href} className="text-[15px] font-medium text-ink transition-colors hover:text-plug-700">
            {NAV_ACTIONS.signIn.label}
          </Link>
          <Button size="sm" href={NAV_ACTIONS.cta.href}>
            {NAV_ACTIONS.cta.label}
          </Button>
        </div>
      </Container>
    </header>
  )
}