import { Link, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { NAV_ACTIONS, NAV_LINKS } from '@/config/navigation'
import { Button, Container } from '@/components/ui'
import { Logo } from './Logo'
import { useAuth } from '@/lib/AuthContext'

export function Navbar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 w-full px-4 py-3 sm:px-6 lg:px-8">
      <Container className="flex items-center justify-between rounded-full border bg-white/85 px-5 py-2.5 shadow-float backdrop-blur-sm sm:px-8">
        <Logo />

        <nav aria-label="Primary" className="flex gap-9 text-[15px] font-medium text-ink/[0.78]">
          {NAV_LINKS.map(({ label, href }) => (
            <a key={label} href={href} className="transition-colors hover:text-ink">
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-5.5">
          {user ? (
            <>
              <span className="max-w-[140px] truncate text-[14px] text-muted">{user.email}</span>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1.5 text-[15px] font-medium text-ink transition-colors hover:text-red-600"
              >
                <LogOut size={16} />
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to={NAV_ACTIONS.signIn.href}
                className="text-[15px] font-medium text-ink transition-colors hover:text-plug-700"
              >
                {NAV_ACTIONS.signIn.label}
              </Link>
              <Button size="sm" href={NAV_ACTIONS.cta.href}>
                {NAV_ACTIONS.cta.label}
              </Button>
            </>
          )}
        </div>
      </Container>
    </header>
  )
}
