import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { CalendarDays, Pencil, Trash2 } from 'lucide-react'
import { useStory, useStories } from '@/hooks/useStories'
import { LEAD_H_ITEMS, MORE_H_ITEMS } from '@/lib/constants'
import type { StoryStatus } from '@/lib/types'
import { formatStoryDate, tellingTime } from '@/lib/storyDate'
import { formatMoment } from '@/lib/utils'
import { getAudioUrl } from '@/lib/storage'
import { HSection } from '@/components/story/HSection'
import { BackButton } from '@/components/story/BackButton'
import { StatusPicker } from '@/components/story/StatusPicker'
import { AudioPlayer } from '@/components/audio/AudioPlayer'
import { TagPill } from '@/components/shared/TagPill'
import { Modal } from '@/components/shared/Modal'
import { Fold } from '@/components/shared/Fold'
import { Loading } from '@/components/shared/Loading'
import { NotFound } from '@/components/shared/NotFound'

export function StoryDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { story, loading } = useStory(id)
  const { updateStory, removeStory } = useStories()
  const location = useLocation()
  const [status, setStatus] = useState<StoryStatus | null>(null)
  const [notSaved, setNotSaved] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)

  useEffect(() => {
    if (story?.audioPath) {
      getAudioUrl(story.audioPath).then(setAudioUrl)
    } else {
      setAudioUrl(null)
    }
  }, [story?.audioPath])

  if (loading) return <Loading />
  if (!story) return <NotFound />

  const library = location.state?.library ?? '/'
  const shown = status ?? story.status
  // Shows at once, and goes back if it didn't save
  const handleStatus = async (next: StoryStatus) => {
    setStatus(next)
    setNotSaved(false)
    try {
      await updateStory(story.id, { status: next })
    } catch (e) {
      console.error('Saving the status failed:', e)
      setStatus(shown)
      setNotSaved(true)
    }
  }

  const handleDelete = async () => {
    await removeStory(story.id)
    navigate(library)
  }

  const written = LEAD_H_ITEMS.filter((h) => story[h.key]?.trim())
  const more = MORE_H_ITEMS.filter((h) => story[h.key]?.trim())
  const length = tellingTime(story.fullStoryCopy)

  return (
    <div className="flex flex-col gap-6 pb-4">
      <BackButton label="Your stories" onClick={() => navigate(library)} />

      <div className="flex flex-col gap-2">
        <h1 className="font-display text-h1 font-medium leading-tight text-text-heading break-words">{story.title}</h1>
        <div className="flex flex-wrap items-center gap-x-4">
          <Link
            to={`/story/${story.id}/date`}
            state={{ library }}
            className="inline-flex items-center gap-2 min-h-11 text-label font-semibold text-primary-teal hover:opacity-80 transition-opacity"
          >
            <CalendarDays size={18} />
            {story.date ? formatStoryDate(story) : 'Add a date'}
          </Link>
          <span className="text-caption text-text-muted">
            {[story.date && (story.dateMeans === 'written' ? 'Written then' : 'Happened then'), `added ${formatMoment(story.createdAt)}`, length && `${length} aloud`].filter(Boolean).join(' · ')}
          </span>
        </div>
      </div>

      <StatusPicker value={shown} onChange={handleStatus} />
      {notSaved && <p role="alert" className="text-caption font-semibold text-error">That didn't save, so it's back to how it was. Try again.</p>}

      {(story.tags.length > 0 || story.mood) && (
        <div className="flex flex-wrap items-center gap-2">
          {story.tags.map((tag) => <TagPill key={tag} tag={tag} />)}
          {story.mood && <span className="text-caption font-semibold text-text bg-surface-lavender/50 px-3 py-1 rounded-pill">{story.mood}</span>}
        </div>
      )}

      {audioUrl && <AudioPlayer audioUrl={audioUrl} />}

      {story.shortDescription && (
        <p className="text-body text-text leading-relaxed">
          {story.shortDescription}
        </p>
      )}

      {story.fullStoryCopy && (
        <div className="bg-bg-white rounded-lg shadow-card p-6 md:p-8">
          <p className="text-story text-text-heading whitespace-pre-wrap break-words">
            {story.fullStoryCopy}
          </p>
        </div>
      )}

      {written.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-h3 font-medium text-text-heading">Your 7H Heart Story</h2>
          {written.map((item) => <HSection key={item.key} item={item} value={story[item.key]} />)}
        </section>
      )}
      {more.length > 0 && (
        <Fold title="More H's" note={`${more.length} written`}>
          {more.map((item) => <HSection key={item.key} item={item} value={story[item.key]} />)}
        </Fold>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={() => navigate(`/story/${story.id}/edit`, { state: { library } })}
          className="flex items-center gap-2 bg-primary-teal text-text-inverse rounded-pill px-6 min-h-11 text-caption font-bold hover:opacity-90 transition-opacity"
        >
          <Pencil size={14} /> Edit
        </button>
        <button
          type="button"
          onClick={() => setShowDelete(true)}
          className="min-h-11 flex items-center gap-2 text-caption font-semibold text-text-muted hover:text-error transition-colors"
        >
          <Trash2 size={14} /> Delete
        </button>
      </div>

      <Modal
        open={showDelete}
        onClose={() => setShowDelete(false)}
        title="Delete this story?"
        actions={
          <>
            <button
              onClick={() => setShowDelete(false)}
              className="text-caption font-semibold text-text-muted hover:text-text-heading transition-colors px-4 py-2"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="bg-error text-text-inverse rounded-pill px-5 py-2 text-caption font-bold hover:opacity-90 transition-opacity"
            >
              Delete
            </button>
          </>
        }
      >
        This will permanently remove "{story.title}" from StoryKeepr. This can't be undone.
      </Modal>
    </div>
  )
}
