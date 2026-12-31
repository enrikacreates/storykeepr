import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import type { Story } from '@/lib/types'
import type { StoryDate } from '@/lib/storyDate'
import { formatMoment } from '@/lib/utils'
import { useStories, useStory } from '@/hooks/useStories'
import { StoryDatePicker } from '@/components/story/StoryDatePicker'
import { Arrow, Back } from '@/components/shared/icons'
import { Loading } from '@/components/shared/Loading'
import { usePage } from '@/hooks/usePage'
import { NotFound } from '@/components/shared/NotFound'

/** "When is this story from?", on its own page, so an old story gets its date in a few taps. */
export function StoryDatePage() {
  const { id } = useParams<{ id: string }>()
  const { story, loading } = useStory(id)
  if (loading) return <Loading />
  if (!story) return <NotFound />
  return <DateForm key={story.id} story={story} />
}

function DateForm({ story }: { story: Story }) {
  const navigate = useNavigate()
  const { state } = useLocation()
  const library: string = state?.library ?? '/'
  const { updateStory } = useStories()
  usePage('When is this story from?')
  const [date, setDate] = useState<StoryDate | null>(story)
  const [notSaved, setNotSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  const save = async () => {
    if (!date) return
    setNotSaved(false)
    setSaving(true)
    try {
      await updateStory(story.id, { date: date.date, datePrecision: date.datePrecision, dateMeans: date.dateMeans })
      navigate(library)
    } catch (e) {
      console.error('Saving the date failed:', e)
      setNotSaved(true)
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-[600px] flex-col gap-4 px-4 pb-16 pt-3">
      <Link to={library} className="flex min-h-11 items-center gap-2.5 self-start font-sans text-[13px]"><Back />Library</Link>
      <main className="flex flex-col gap-7 rounded-sheet bg-sheet px-6 py-9 sm:px-12 sm:py-12">
        <div className="flex flex-col gap-2">
          <h1 className="text-[34px] leading-[1.05] tracking-[-0.02em] sm:text-[44px]">When is this story from?</h1>
          <Link to={`/story/${story.id}`} state={{ library }} className="text-[19px] font-light italic text-graphite underline-offset-4 hover:underline">{story.title}</Link>
        </div>
        <StoryDatePicker start={story} onChange={setDate} />
        <p className="meta">Added to StoryKeepr {formatMoment(story.createdAt)}. That day never moves the story.</p>
        <button type="button" onClick={save} disabled={!date || saving} className="main-button">{saving ? 'Saving' : 'Save the date'}<Arrow /></button>
        {notSaved && <p role="alert" className="-mt-3 font-sans text-[13px] text-error">That didn't save. Try again.</p>}
      </main>
    </div>
  )
}
