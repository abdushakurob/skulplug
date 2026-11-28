import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut, Menu, X } from 'lucide-react'
import { MORE_NAV_LINKS, NAV_ACTIONS, NAV_LINKS, PRIMARY_NAV_LINKS } from '@/config/navigation'
import { Button, Container } from '@/components/ui'
import { Logo } from './Logo'
import { useAuth } from '@/lib/AuthContext'
import { getUserIdentity } from '@/lib/userProfile'

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const identity = user ? getUserIdentity(user) : null

  const handleSignOut = async () => {
    setMenuOpen(false)
    await signOut()
    navigate('/')
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 w-full px-3 py-2.5 sm:px-6 sm:py-3 lg:px-8">
      <Container className="relative flex items-center justify-between rounded-2xl border bg-white/90 px-3 py-2 shadow-float backdrop-blur-sm sm:rounded-full sm:px-5 sm:py-2.5 lg:px-8">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-4 text-[13px] font-medium text-ink/[0.78] xl:flex">
          {PRIMARY_NAV_LINKS.map(({ label, href }) => (
            <a key={label} href={href} className="transition-colors hover:text-ink">
              {label}
            </a>
          ))}
          <div
            className="relative"
            onMouseEnter={() => setMoreOpen(true)}
            onMouseLeave={() => setMoreOpen(false)}
            onFocus={() => setMoreOpen(true)}
            onBlur={(event) => {
              const nextFocus = event.relatedTarget
              if (!(nextFocus instanceof Node) || !event.currentTarget.contains(nextFocus)) {
                setMoreOpen(false)
              }
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setMoreOpen(false)
            }}
          >
            <button
              type="button"
              aria-expanded={moreOpen}
              aria-controls="desktop-more-menu"
              className="flex items-center gap-1 rounded-lg py-2 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-plug-100"
            >
              More
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`transition-transform ${moreOpen ? 'rotate-180' : ''}`}
              />
            </button>
            <div
              id="desktop-more-menu"
              hidden={!moreOpen}
              className="absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border bg-white p-2 shadow-float"
            >
              {MORE_NAV_LINKS.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  onClick={() => setMoreOpen(false)}
                  className="flex min-h-10 items-center rounded-xl px-3 text-sm font-medium text-ink transition-colors hover:bg-surface"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </nav>

        <div className="hidden items-center gap-4 xl:flex">
          {user && identity ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-2 rounded-full border border-border bg-surface/80 py-1 pl-1.5 pr-3 text-sm font-medium text-ink transition-colors hover:border-plug-200 hover:bg-plug-50"
              >
                <span className="flex size-6 items-center justify-center rounded-full bg-plug-600 text-[11px] font-bold text-white">
                  {identity.initials}
                </span>
                <span className="max-w-[120px] truncate">{identity.firstName}</span>
              </Link>
              <Button size="sm" href="/dashboard">
                Dashboard
              </Button>
              <button
                onClick={handleSignOut}
                aria-label="Log out"
                className="flex cursor-pointer items-center gap-1.5 text-[14px] font-medium text-muted transition-colors hover:text-red-600"
              >
                <LogOut size={15} />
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

        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-plug-100 xl:hidden"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>

        {menuOpen && (
          <div
            id="mobile-navigation"
            className="absolute inset-x-0 top-full z-50 mt-2 rounded-2xl border bg-white p-3 shadow-float xl:hidden"
          >
            <nav aria-label="Mobile primary" className="flex flex-col">
              {NAV_LINKS.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-ink transition-colors hover:bg-surface"
                >
                  {label}
                </a>
              ))}
            </nav>

            <div className="mt-3 border-t pt-3">
              {user && identity ? (
                <div className="flex flex-col gap-3 px-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-full bg-plug-600 text-xs font-bold text-white">
                      {identity.initials}
                    </span>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-semibold text-ink">{identity.fullName}</span>
                      <span className="truncate text-xs text-muted">@{identity.handle}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button size="sm" href="/dashboard" onClick={() => setMenuOpen(false)}>
                      Dashboard
                    </Button>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex min-h-10 items-center justify-center gap-2 rounded-full border border-border-strong px-3 text-sm font-medium text-ink"
                    >
                      <LogOut size={15} aria-hidden="true" />
                      Log out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 px-1">
                  <Link
                    to={NAV_ACTIONS.signIn.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-10 items-center justify-center rounded-full border border-border-strong px-3 text-sm font-semibold text-ink"
                  >
                    {NAV_ACTIONS.signIn.label}
                  </Link>
                  <Button size="sm" href={NAV_ACTIONS.cta.href} onClick={() => setMenuOpen(false)}>
                    {NAV_ACTIONS.cta.label}
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </Container>
    </header>
  )
}
