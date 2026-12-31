import type { StoryStatus } from '@/lib/types'
import { STATUSES } from '@/lib/constants'

export function StatusPicker({ value, onChange }: { value: StoryStatus; onChange: (status: StoryStatus) => void }) {
  return (
    <div role="group" aria-label="How ready is this story?" className="inline-flex rounded-full border border-rule bg-sheet p-[3px] font-sans text-[13px]">
      {STATUSES.map((s) => (
        <button
          key={s.key}
          type="button"
          aria-pressed={value === s.key}
          onClick={() => onChange(s.key)}
          className={`rounded-full px-3 py-1.5 sm:px-5 ${value === s.key ? 'bg-title text-white' : 'text-graphite hover:text-ink'}`}
        >
          {s.label}
        </button>
      ))}
    </div>
  )
}
