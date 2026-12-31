import type { StoryInput } from '@/lib/types'
import { RecordButton } from '@/components/audio/RecordButton'
import { AudioPlayer } from '@/components/audio/AudioPlayer'
import { useAudioRecorder } from '@/hooks/useAudioRecorder'
import { useStoryDraft } from '@/hooks/useStoryDraft'
import { BackButton } from './BackButton'
import { AllHsFold, DateField, SaveButton, TagsField, TextField } from './fields'

interface FreeformEditorProps {
  onSave: (data: StoryInput) => void
  onBack: () => void
  saving: boolean
}

export function FreeformEditor({ onSave, onBack, saving }: FreeformEditorProps) {
  const draft = useStoryDraft()
  const { isRecording, audioBlob, audioUrl, startRecording, stopRecording, clearRecording } = useAudioRecorder()

  const save = () => {
    const input = draft.toInput()
    if (input) onSave({ ...input, audioBlob: audioBlob ?? undefined })
  }

  return (
    <div className="flex flex-col gap-5">
      <BackButton label="Back" onClick={onBack} />
      <TextField label="Title" value={draft.title} onChange={draft.setTitle} placeholder="Give your story a name..." autoFocus />
      <DateField draft={draft} />
      <TextField label="Your story" value={draft.fullStoryCopy} onChange={draft.setFullStoryCopy} placeholder="Just write. Tell it however it comes out..." rows={10} />
      <div><RecordButton isRecording={isRecording} onStart={startRecording} onStop={stopRecording} /></div>
      {audioUrl && <AudioPlayer audioUrl={audioUrl} onRemove={clearRecording} />}
      <TextField label="In a line or two" value={draft.shortDescription} onChange={draft.setShortDescription} placeholder="What's it about?" rows={2} />
      <AllHsFold draft={draft} />
      <TagsField draft={draft} />
      <TextField label="Mood (optional)" value={draft.mood} onChange={draft.setMood} placeholder="Grateful, anxious, hopeful..." />
      <SaveButton draft={draft} label="Save story" onSave={save} saving={saving} />
    </div>
  )
}
