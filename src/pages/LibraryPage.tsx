import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import startHere from '@/assets/start-here.svg?raw'
import { useStories } from '@/hooks/useStories'
import { findStories } from '@/lib/findStories'
import { STATUSES, statusName } from '@/lib/constants'
import { tellingTime } from '@/lib/storyDate'
import type { Story } from '@/lib/types'
import { SiteNav } from '@/components/layout/SiteNav'
import { StoryRow } from '@/components/library/StoryRow'
import { Fold } from '@/components/shared/Fold'
import { Loading } from '@/components/shared/Loading'
import { Pick } from '@/components/shared/Pick'
import { usePage } from '@/hooks/usePage'
import { Arrow } from '@/components/shared/icons'

const READINESS = [...STATUSES].reverse().map((s) => ({ key: s.key, label: statusName(s.key) }))
const FILTER = 'inline-flex min-h-9 items-center gap-1.5 text-graphite'

export function LibraryPage() {
  const { stories, tags, loading, failed, refresh } = useStories()
  usePage()
  // What's being looked at is in the address, so coming back from a story returns to it
  const [params, setParams] = useSearchParams()
  const get = (key: string) => params.get(key) ?? ''
  const put = (key: string, value: string) => setParams((now) => { if (value) now.set(key, value); else now.delete(key); return now }, { replace: true })
  const library = params.size ? `/?${params}` : '/'

  const look = { q: get('q'), show: get('show'), year: get('year'), theme: get('theme'), view: get('view') }
  const found = findStories(stories, look)
  const years = [...new Set(stories.flatMap((s) => s.date?.slice(0, 4) ?? []))].sort().reverse()
  const same = (list: string[]) => list.map((key) => ({ key, label: key }))
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-4 pb-16 pt-6 sm:px-10 sm:pt-10 lg:gap-14 lg:px-[120px]">
      <SiteNav />
      <main className="flex flex-col gap-12 lg:gap-14">
        <section className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-6">
          <div className="flex flex-col gap-6 lg:col-span-8 lg:gap-8">
            <p className="meta text-[13px]">{today}</p>
            <div className="flex flex-col gap-1">
              <span aria-hidden="true" className="meta uppercase tracking-[0.08em]">Showing</span>
              <Pick
                label="Showing"
                name="Every story"
                value={look.show}
                options={[...READINESS, { key: 'undated', label: 'No date yet' }]}
                onChange={(v) => put('show', v)}
                className="flex min-h-11 w-full items-center justify-between border-b border-ink px-1 text-[22px]"
              />
            </div>
            <h1 className="text-[40px] leading-[0.98] tracking-[-0.03em] sm:text-[56px] lg:text-[72px]">Which story will<br />you keep today?</h1>
          </div>
          <div className="flex flex-col gap-4 lg:col-span-4">
            <span aria-hidden="true" className="ml-6 hidden h-[112px] w-[150px] lg:block" dangerouslySetInnerHTML={{ __html: startHere }} />
            <Link to="/new" state={{ library }} className="main-button min-h-[66px] px-7 text-[15px]">Begin a new story<Arrow size={28} /></Link>
            <PressN library={library} />
          </div>
        </section>

        {loading && stories.length === 0 ? <Loading /> : failed && stories.length === 0 ? (
          <div role="alert" className="flex flex-col items-center gap-5 rounded-sheet bg-sheet px-5 py-16 text-center">
            <p className="text-[22px]">Your stories didn't open. They're safe, so try again.</p>
            <button type="button" onClick={refresh} className="main-button">Try again</button>
          </div>
        ) : stories.length === 0 ? (
          <div className="rounded-sheet bg-sheet px-5 py-16 text-center">
            <h2 className="text-[28px]">No stories yet</h2>
            <p className="mt-2 text-[18px] font-light italic text-graphite">This is where they'll live, by the day they're from.</p>
          </div>
        ) : (
          <section className="grid items-start gap-6 lg:grid-cols-12">
            <div className="rounded-sheet bg-sheet px-5 pb-6 pt-7 sm:px-12 sm:pt-9 lg:col-span-8">
              <div className="flex items-center justify-between gap-4 border-t border-ink pb-4 pt-2 font-sans text-[12px] uppercase tracking-[0.08em]">
                <span className="flex flex-wrap items-center gap-x-6 gap-y-1">
                  <h2 className="text-ink">Contents</h2>
                  {years.length > 0 && <Pick label="Year" name="Year" value={look.year} options={same(years)} onChange={(v) => put('year', v)} className={FILTER} />}
                  <Pick label="Readiness" name="Readiness" value={look.show === 'undated' ? '' : look.show} options={READINESS} onChange={(v) => put('show', v)} className={FILTER} />
                </span>
                <span role="status" className="whitespace-nowrap">{found.length} {found.length === 1 ? 'story' : 'stories'}</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-3 font-sans text-[13px]">
                {tags.length > 0 && <Pick label="Themes" name="Themes" value={look.theme} options={same(tags)} onChange={(v) => put('theme', v)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-rule px-3 text-graphite" />}
                <input type="search" aria-label="Search your stories" placeholder="Search" value={look.q} onChange={(e) => put('q', e.target.value)} className="h-9 w-32 rounded-full border border-rule px-3 focus:w-52 focus:border-title" />
                <span role="group" aria-label="Order" className="ml-auto flex gap-x-4">
                  {[['', 'By date'], ['ready', 'By readiness']].map(([key, label]) => (
                    <button key={key} type="button" aria-pressed={look.view === key} onClick={() => put('view', key)} className="group min-h-9">
                      <span className={look.view === key ? 'border-b border-ink' : 'text-graphite'}>{label}</span>
                    </button>
                  ))}
                </span>
              </div>
              {found.length === 0 && (
                <p className="py-10 text-center text-[20px] font-light italic text-graphite">
                  No stories match that. <button type="button" className="link not-italic" onClick={() => setParams({}, { replace: true })}>Show every story</button>
                </p>
              )}
              <ol>{found.map((s) => <StoryRow key={s.id} story={s} library={library} />)}</ol>
            </div>
            <div className="flex flex-col gap-8 lg:col-span-4">
              <Shelf title="Ready to tell" stories={stories.filter((s) => s.status === 'ready')} library={library} under={(s) => { const t = tellingTime(s.fullStoryCopy); return t && <p className="meta mt-2">{t} aloud</p> }} />
              <Shelf title="No date yet" stories={stories.filter((s) => !s.date)} library={library} under={(s) => <Link to={`/story/${s.id}/date`} state={{ library }} aria-label={`Add a date to ${s.title}`} className="link mt-1 text-graphite">Add a date</Link>} />
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

function Shelf({ title, stories, library, under }: { title: string; stories: Story[]; library: string; under: (story: Story) => ReactNode }) {
  if (stories.length === 0) return null
  return (
    <Fold card title={title} note={stories.length}>
      <ul className="flex flex-col gap-5">
        {stories.map((s) => (
          <li key={s.id} className="rounded-card bg-sheet px-5 py-5 sm:px-9">
            <Link to={`/story/${s.id}`} state={{ library }} className="block break-words text-[24px] leading-[1.15] tracking-[-0.01em] text-title underline-offset-4 hover:underline">{s.title}</Link>
            {under(s)}
          </li>
        ))}
      </ul>
    </Fold>
  )
}

const N_OFF = 'storykeepr-n-off'

/** N starts a story. It can be switched off, because one-letter keys get in the way of voice control. */
function PressN({ library }: { library: string }) {
  const navigate = useNavigate()
  const [off, setOff] = useState(() => { try { return !!localStorage.getItem(N_OFF) } catch { return false } })

  useEffect(() => {
    if (off) return
    const press = (e: KeyboardEvent) => {
      const typing = (e.target as Element).closest?.('input, textarea, select, dialog')
      if (e.key.toLowerCase() !== 'n' || e.metaKey || e.ctrlKey || e.altKey || typing) return
      e.preventDefault()
      navigate('/new', { state: { library } })
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [off, navigate, library])

  const flip = () => {
    try { if (off) localStorage.removeItem(N_OFF); else localStorage.setItem(N_OFF, '1') } catch { /* it lasts for this visit */ }
    setOff(!off)
  }
  return (
    <p className="meta hidden items-center gap-3 lg:flex">
      {off ? 'The N key is off' : 'or press N anywhere'}
      <button type="button" onClick={flip} className="min-h-6 underline underline-offset-4">{off ? 'Turn it on' : 'Turn off'}</button>
    </p>
  )
}
