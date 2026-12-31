import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '@/lib/auth'
import { Avatar } from '@/components/shared/Avatar'
import { Book } from '@/components/shared/icons'

export function SiteNav() {
  const { firstName, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  return (
    <header className="flex items-center justify-between font-sans text-[14px]">
      <Link to="/" className="flex min-h-11 items-center gap-2.5 font-serif text-[26px] leading-none tracking-[-0.02em]"><Book />StoryKeepr</Link>
      <nav aria-label="Main" className="flex items-center gap-6 sm:gap-10">
        <Link to="/" className="border-b border-ink py-3">Library</Link>
        <div className="relative" onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
          <button type="button" aria-expanded={open} aria-label={`${firstName || 'You'}, your account`} onClick={() => setOpen(!open)} className="flex min-h-11 items-center gap-2.5 font-serif text-[18px]">
            <Avatar size={30} /><span className="hidden sm:inline">{firstName}</span>
          </button>
          {open && (
            <div className="absolute right-0 top-full z-10 rounded-toggle border border-rule bg-sheet">
              <button type="button" onClick={signOut} className="min-h-11 px-5 whitespace-nowrap">Sign out</button>
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}
