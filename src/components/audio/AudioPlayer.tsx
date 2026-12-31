import { Close } from '@/components/shared/icons'

export function AudioPlayer({ audioUrl, onRemove }: { audioUrl: string; onRemove: () => void }) {
  return (
    <div className="flex items-center gap-1">
      <audio controls src={audioUrl} aria-label="Your recording" className="h-9 min-w-0 flex-1" />
      <button type="button" onClick={onRemove} aria-label="Take the recording off" className="-mr-2 flex h-9 w-9 shrink-0 items-center justify-center text-graphite hover:text-error"><Close size={12} /></button>
    </div>
  )
}
