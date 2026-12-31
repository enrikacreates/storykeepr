import { Mic, Stop } from '@/components/shared/icons'

interface RecordButtonProps {
  isRecording: boolean
  blocked: boolean
  onStart: () => void
  onStop: () => void
  /** Only the microphone, for the top of the page */
  small?: boolean
}

export function RecordButton({ isRecording, blocked, onStart, onStop, small }: RecordButtonProps) {
  if (small) {
    return (
      <button type="button" onClick={isRecording ? onStop : onStart} aria-label={isRecording ? 'Stop recording' : 'Record this story'} className={`flex h-10 w-10 items-center justify-center ${isRecording ? 'text-error' : 'text-graphite hover:text-ink'}`}>
        {isRecording ? <Stop /> : <Mic size={17} />}
      </button>
    )
  }
  return (
    <>
      <button
        type="button"
        onClick={isRecording ? onStop : onStart}
        className={`flex min-h-11 items-center gap-2.5 self-start rounded-full border px-5 text-[13px] ${isRecording ? 'border-error bg-error text-white' : 'border-button text-ink'}`}
      >
        {isRecording ? <Stop /> : <Mic />}
        {isRecording ? 'Stop recording' : 'Record'}
      </button>
      {blocked && <p role="alert" className="text-error">Your microphone didn't open. Allow it for this site in your browser, then try again.</p>}
    </>
  )
}
