import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { LogOut, Plus } from 'lucide-react'
import { useAuth } from '@/lib/auth'
import { BottomNav } from './BottomNav'

export function AppShell() {
  const { signOut } = useAuth()
  const { pathname } = useLocation()
  // The library is a list to look across. Everything else is for reading and writing.
  const width = pathname === '/' ? 'max-w-[1040px]' : 'max-w-2xl'

  return (
    <div className="min-h-screen bg-bg-cream pb-28 md:pb-16">
      <header className="sticky top-0 z-10 bg-bg-cream/95 backdrop-blur-sm px-5 md:px-10 py-4">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="font-display text-brand font-medium text-text-heading">StoryKeepr</Link>
          <div className="flex items-center gap-7">
            <nav className="hidden md:flex items-center gap-7">
              <NavLink to="/" end className={({ isActive }) => `inline-flex items-center min-h-11 text-label font-semibold ${isActive ? 'text-primary-teal' : 'text-text'}`}>
                Library
              </NavLink>
              <Link to="/new" className="inline-flex items-center gap-2 min-h-11 px-5 rounded-pill bg-primary-teal text-text-inverse text-label font-semibold hover:opacity-90 transition-opacity">
                <Plus size={18} /> New story
              </Link>
            </nav>
            <button
              type="button"
              onClick={signOut}
              className="w-11 h-11 -mr-3 flex items-center justify-center text-text-muted hover:text-text-heading transition-colors"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>
      <main className={`${width} mx-auto px-5 md:pt-6`}>
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
