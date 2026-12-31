import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import type { StoryInput } from '@/lib/types'
import { LEAD_H_ITEMS } from '@/lib/constants'
import { RecordButton } from '@/components/audio/RecordButton'
import { AudioPlayer } from '@/components/audio/AudioPlayer'
import { useAudioRecorder } from '@/hooks/useAudioRecorder'
import { useStoryDraft } from '@/hooks/useStoryDraft'
import { BackButton } from './BackButton'
import { StepCard } from './StepCard'
import { ProgressIndicator } from './ProgressIndicator'
import { DateField, MoreHs, SaveButton, TagsField, TextField } from './fields'

interface GuidedFlowProps {
  onSave: (data: StoryInput) => void
  onBack: () => void
  saving: boolean
}

/** One H at a time through the 7H, then the rest of the story on one page. */
export function GuidedFlow({ onSave, onBack, saving }: GuidedFlowProps) {
  const draft = useStoryDraft()
  const [step, setStep] = useState(0)
  const { isRecording, audioBlob, audioUrl, startRecording, stopRecording, clearRecording } = useAudioRecorder()

  const recording = (
    <>
      <div><RecordButton isRecording={isRecording} onStart={startRecording} onStop={stopRecording} /></div>
      {audioUrl && <AudioPlayer audioUrl={audioUrl} onRemove={clearRecording} />}
    </>
  )

  if (step < LEAD_H_ITEMS.length) {
    const item = LEAD_H_ITEMS[step]
    return (
      <div className="flex flex-col gap-4">
        <ProgressIndicator total={LEAD_H_ITEMS.length} current={step} />
        <p className="text-caption text-text-muted text-center">{step + 1} of {LEAD_H_ITEMS.length}</p>
        <StepCard key={item.key} item={item} value={draft.hs[item.key]} onChange={(v) => draft.setH(item.key, v)} autoFocus />
        {recording}
        <div className="flex justify-between">
          <BackButton label="Back" onClick={() => (step ? setStep(step - 1) : onBack())} />
          <button
            type="button"
            onClick={() => setStep(step + 1)}
            className="min-h-11 flex items-center gap-1.5 bg-primary-teal text-text-inverse rounded-pill px-6 text-caption font-bold hover:opacity-90 transition-opacity"
          >
            {draft.hs[item.key].trim() ? 'Next' : 'Skip for now'} <ArrowRight size={16} />
          </button>
        </div>
      </div>
    )
  }

  const save = () => {
    const input = draft.toInput()
    if (input) onSave({ ...input, fullStoryCopy: input.fullStoryCopy || draft.fromHs, audioBlob: audioBlob ?? undefined })
  }

  return (
    <div className="flex flex-col gap-5">
      <BackButton label="Back to your 7H" onClick={() => setStep(LEAD_H_ITEMS.length - 1)} />
      <h2 className="font-display text-h2 font-medium text-text-heading">Finish your story</h2>
      <TextField label="Title" value={draft.title} onChange={draft.setTitle} placeholder="Give your story a name..." />
      <DateField draft={draft} />
      <TextField
        label="Your story"
        hint="Write it out, or leave it and your H's go in here together."
        value={draft.fullStoryCopy}
        onChange={draft.setFullStoryCopy}
        placeholder={draft.fromHs || 'Tell the full story...'}
        rows={8}
      />
      {recording}
      <TextField label="In a line or two" value={draft.shortDescription} onChange={draft.setShortDescription} placeholder="What's it about?" rows={2} />
      <MoreHs draft={draft} />
      <TagsField draft={draft} />
      <TextField label="Mood (optional)" value={draft.mood} onChange={draft.setMood} placeholder="Grateful, anxious, hopeful..." />
      <SaveButton draft={draft} label="Save story" onSave={save} saving={saving} />
    </div>
  )
}
