import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { useStories } from '@/hooks/useStories'
import { useSearch } from '@/hooks/useSearch'
import { byYear } from '@/lib/storyDate'
import { STATUSES } from '@/lib/constants'
import type { Story } from '@/lib/types'
import { SearchBar } from '@/components/library/SearchBar'
import { FilterPills } from '@/components/library/FilterPills'
import { StoryRow } from '@/components/library/StoryRow'
import { EmptyState } from '@/components/shared/EmptyState'
import { Loading } from '@/components/shared/Loading'

const VIEWS = [
  { key: 'date', label: 'By date' },
  { key: 'ready', label: 'By readiness' },
] as const

export function LibraryPage() {
  const { stories, tags, loading, failed, refresh } = useStories()
  const { query, setQuery, activeTag, setActiveTag, filtered } = useSearch(stories)
  // In the address, so Back from a story returns to the same view
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'ready' ? 'ready' : 'date'
  const library = view === 'ready' ? '/?view=ready' : '/'

  if (loading) return <Loading />
  if (failed && stories.length === 0) {
    return (
      <div role="alert" className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-body text-text">Your stories didn't open. They're safe, so try again.</p>
        <button type="button" onClick={refresh} className="min-h-12 px-7 rounded-pill bg-primary-teal text-text-inverse text-label font-bold">Try again</button>
      </div>
    )
  }
  if (stories.length === 0) return <EmptyState />

  const ready = stories.filter((s) => s.status === 'ready').length
  const rows = (list: Story[], underYear: boolean) => (
    <ul>{list.map((s) => <StoryRow key={s.id} story={s} underYear={underYear} library={library} />)}</ul>
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-h1 font-medium leading-tight text-text-heading">Your stories</h1>
          <p className="text-label text-text-muted">
            {stories.length} {stories.length === 1 ? 'story' : 'stories'}, {ready} ready to tell
          </p>
        </div>
        <div role="group" aria-label="Show stories" className="flex gap-2">
          {VIEWS.map((v) => (
            <button
              key={v.key}
              type="button"
              aria-pressed={view === v.key}
              onClick={() => setParams(v.key === 'ready' ? { view: 'ready' } : {}, { replace: true })}
              className={`min-h-11 px-5 rounded-pill text-caption font-semibold whitespace-nowrap transition-colors ${
                view === v.key ? 'bg-primary-teal text-text-inverse' : 'bg-bg-white text-text'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      <SearchBar value={query} onChange={setQuery} />
      <FilterPills tags={tags} activeTag={activeTag} onSelectTag={setActiveTag} />

      {filtered.length === 0 && <p className="text-center text-body text-text-muted py-8">No stories match that.</p>}

      <div className="flex flex-col gap-7">
        {view === 'date'
          ? byYear(filtered).map((g) => (
              <Group key={g.year ?? 'none'} name={g.year ?? 'No date yet'} hint={g.year ? undefined : 'They wait here until you remember.'}>
                {rows(g.stories, true)}
              </Group>
            ))
          : [...STATUSES].reverse().map((s) => {
              const list = filtered.filter((story) => story.status === s.key)
              return list.length > 0 && <Group key={s.key} name={s.label} hint={s.hint}>{rows(list, false)}</Group>
            })}
      </div>
    </div>
  )
}

function Group({ name, hint, children }: { name: string; hint?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col md:flex-row md:gap-8">
      <div className="md:w-[120px] shrink-0 pt-3.5 pb-2">
        <h2 className="font-display text-year font-medium text-text-heading">{name}</h2>
        {hint && <p className="text-caption text-text-muted">{hint}</p>}
      </div>
      <div className="flex-1 min-w-0">{children}</div>
    </section>
  )
}
