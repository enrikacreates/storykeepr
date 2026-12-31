import { Link } from 'react-router'
import { CalendarDays, Mic } from 'lucide-react'
import type { Story } from '@/lib/types'
import { formatStoryDate, formatWithinYear, localDay, tellingTime, todayISO } from '@/lib/storyDate'
import { StoryStatus } from './StoryStatus'

interface StoryRowProps {
  story: Story
  /** Under a year, "Dec 30" is enough. Anywhere else the date says its year too. */
  underYear: boolean
  /** The library as it's being looked at, for coming back to */
  library: string
}

export function StoryRow({ story, underYear, library }: StoryRowProps) {
  const isNew = localDay(new Date(story.createdAt)) === todayISO()
  const about = [...story.tags.slice(0, 2), tellingTime(story.fullStoryCopy)].filter(Boolean).join(' · ')
  const undated = !story.date
  const showStatus = !undated || !underYear

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-5 shadow-[inset_0_1px_0_var(--color-divider)]">
      {!undated && (
        <span className={`basis-full text-caption font-medium text-text-muted ${underYear ? 'sm:basis-20' : 'sm:basis-40'}`}>
          {underYear ? formatWithinYear(story) : formatStoryDate(story)}
        </span>
      )}
      <div className="flex-1 basis-60 min-w-0 flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Link to={`/story/${story.id}`} state={{ library }} className="text-row font-semibold text-text-heading hover:text-primary-teal transition-colors break-words min-w-0">
            {story.title || 'Untitled Story'}
          </Link>
          {isNew && (
            <span className="text-badge font-semibold px-2.5 py-0.5 rounded-pill bg-surface-mint text-primary-teal whitespace-nowrap">New today</span>
          )}
          {story.audioPath && <Mic size={14} aria-label="Has a recording" className="text-primary-teal shrink-0" />}
        </div>
        {about && <p className="text-caption text-text-muted">{about}</p>}
      </div>
      {showStatus && <StoryStatus status={story.status} />}
      {undated && (
        <Link
          to={`/story/${story.id}/date`}
          state={{ library, back: library }}
          aria-label={`Add a date to ${story.title}`}
          className="inline-flex items-center gap-2 min-h-11 px-5 rounded-pill bg-surface-mint text-primary-teal text-caption font-semibold hover:opacity-80 transition-opacity"
        >
          <CalendarDays size={18} /> Add a date
        </Link>
      )}
    </li>
  )
}
