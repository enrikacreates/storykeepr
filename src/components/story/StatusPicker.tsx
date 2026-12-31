import type { StoryStatus } from '@/lib/types'
import { STATUSES } from '@/lib/constants'

interface StatusPickerProps {
  value: StoryStatus
  onChange: (status: StoryStatus) => void
}

export function StatusPicker({ value, onChange }: StatusPickerProps) {
  return (
    <div role="group" aria-label="How ready is this story?" className="flex flex-wrap gap-2">
      {STATUSES.map((s) => (
        <button
          key={s.key}
          type="button"
          aria-pressed={value === s.key}
          title={s.hint}
          onClick={() => onChange(s.key)}
          className={`min-h-11 px-5 rounded-pill text-caption font-semibold transition-colors ${
            value === s.key ? 'bg-primary-teal text-text-inverse' : 'bg-bg-white text-text shadow-card hover:shadow-md'
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  )
}
