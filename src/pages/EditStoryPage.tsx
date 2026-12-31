import { useState, useEffect } from 'react'
import { useLocation, useParams, useNavigate } from 'react-router'
import type { Story } from '@/lib/types'
import { useStory, useStories } from '@/hooks/useStories'
import { useStoryDraft } from '@/hooks/useStoryDraft'
import { useAudioRecorder } from '@/hooks/useAudioRecorder'
import { getAudioUrl } from '@/lib/storage'
import { NotSaved } from '@/components/story/NotSaved'
import { BackButton } from '@/components/story/BackButton'
import { StatusPicker } from '@/components/story/StatusPicker'
import { DateField, LeadHs, MoreHs, SaveButton, TagsField, TextField } from '@/components/story/fields'
import { RecordButton } from '@/components/audio/RecordButton'
import { AudioPlayer } from '@/components/audio/AudioPlayer'
import { Loading } from '@/components/shared/Loading'
import { NotFound } from '@/components/shared/NotFound'

export function EditStoryPage() {
  const { id } = useParams<{ id: string }>()
  const { story, loading } = useStory(id)
  if (loading) return <Loading />
  if (!story) return <NotFound />
  return <EditForm key={story.id} story={story} />
}

function EditForm({ story }: { story: Story }) {
  const navigate = useNavigate()
  const { state } = useLocation()
  const { updateStory } = useStories()
  const draft = useStoryDraft(story)
  const [notSaved, setNotSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [oldAudioUrl, setOldAudioUrl] = useState<string | null>(null)
  const [keepOldAudio, setKeepOldAudio] = useState(true)
  const { isRecording, audioBlob, audioUrl, startRecording, stopRecording, clearRecording } = useAudioRecorder()

  useEffect(() => {
    if (story.audioPath) getAudioUrl(story.audioPath).then(setOldAudioUrl)
  }, [story.audioPath])

  const save = async () => {
    const input = draft.toInput()
    if (!input) return
    setNotSaved(false)
    setSaving(true)
    try {
      // An empty path is what takes the recording off the story.
      await updateStory(story.id, { ...input, audioBlob: audioBlob ?? undefined, ...(!keepOldAudio && { audioPath: '' }) })
      navigate(`/story/${story.id}`, { replace: true, state })
    } catch (e) {
      console.error('updateStory failed:', e)
      setNotSaved(true)
      setSaving(false)
    }
  }

  // A new recording first, or the one that was there
  const playing = audioUrl || (keepOldAudio ? oldAudioUrl : null)

  return (
    <div className="flex flex-col gap-5 pb-4">
      <BackButton label="Cancel" onClick={() => navigate(`/story/${story.id}`, { state })} />
      <TextField label="Title" value={draft.title} onChange={draft.setTitle} />
      <StatusPicker value={draft.status} onChange={draft.setStatus} />
      <DateField draft={draft} />
      <TextField label="Your story" value={draft.fullStoryCopy} onChange={draft.setFullStoryCopy} rows={12} />
      <div><RecordButton isRecording={isRecording} onStart={startRecording} onStop={stopRecording} /></div>
      {playing && <AudioPlayer audioUrl={playing} onRemove={() => (audioUrl ? clearRecording() : setKeepOldAudio(false))} />}
      <TextField label="In a line or two" value={draft.shortDescription} onChange={draft.setShortDescription} rows={2} />
      <h3 className="font-display text-h3 font-medium text-text-heading mt-2">Your 7H Heart Story</h3>
      <LeadHs draft={draft} />
      <MoreHs draft={draft} />
      <TagsField draft={draft} />
      <TextField label="Mood (optional)" value={draft.mood} onChange={draft.setMood} />
      <SaveButton draft={draft} label="Save changes" onSave={save} saving={saving} />
      {notSaved && <NotSaved />}
    </div>
  )
}
