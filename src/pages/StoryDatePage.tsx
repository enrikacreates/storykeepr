import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import type { Story } from '@/lib/types'
import type { StoryDate } from '@/lib/storyDate'
import { formatMoment } from '@/lib/utils'
import { useStories, useStory } from '@/hooks/useStories'
import { BackButton } from '@/components/story/BackButton'
import { NotSaved } from '@/components/story/NotSaved'
import { StoryDatePicker } from '@/components/story/StoryDatePicker'
import { Loading } from '@/components/shared/Loading'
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
  const { updateStory } = useStories()
  const [date, setDate] = useState<StoryDate | null>(story)
  const [notSaved, setNotSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const back = () => navigate(state?.back ?? `/story/${story.id}`, { state })

  const save = async () => {
    if (!date) return
    setNotSaved(false)
    setSaving(true)
    try {
      await updateStory(story.id, { date: date.date, datePrecision: date.datePrecision, dateMeans: date.dateMeans })
      back()
    } catch (e) {
      console.error('Saving the date failed:', e)
      setNotSaved(true)
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-5 pb-4">
      <BackButton label={story.title} onClick={back} />
      <h2 className="font-display text-h1 font-medium text-text-heading leading-tight">When is this story from?</h2>
      <StoryDatePicker start={story} onChange={setDate} />
      <div className="px-1 flex flex-col gap-1">
        <p className="flex justify-between gap-3 text-label">
          <span className="text-text-muted">Added to StoryKeepr</span>
          <span className="font-semibold text-text-heading">{formatMoment(story.createdAt)}</span>
        </p>
        <p className="text-caption text-text-muted">The added date is set for you and never moves the story.</p>
      </div>
      <button
        type="button"
        onClick={save}
        disabled={!date || saving}
        className="min-h-13 w-full bg-primary-teal text-text-inverse rounded-pill text-label font-bold hover:opacity-90 transition-opacity disabled:opacity-40"
      >
        {saving ? 'Saving...' : 'Save the date'}
      </button>
      {notSaved && <NotSaved />}
    </div>
  )
}
