import type { StoryStatus as Status } from '@/lib/types'
import { STATUSES } from '@/lib/constants'

/** Three dots that fill up as a story gets ready. */
export function StoryStatus({ status }: { status: Status }) {
  const step = STATUSES.findIndex((s) => s.key === status)
  return (
    <span className={`inline-flex items-center gap-2 text-caption font-semibold whitespace-nowrap ${status === 'ready' ? 'text-primary-teal' : 'text-text-muted'}`}>
      <span aria-hidden="true" className="inline-flex gap-[3px]">
        {STATUSES.map((s, i) => (
          <span key={s.key} className={`w-[7px] h-[7px] rounded-full ${i <= step ? 'bg-primary-teal' : 'bg-dot-off'}`} />
        ))}
      </span>
      {STATUSES[step].label}
    </span>
  )
}
