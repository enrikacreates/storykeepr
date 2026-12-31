import { Link } from 'react-router'
import type { Story } from '@/lib/types'
import { formatPlate, localDay, tellingTime, todayISO } from '@/lib/storyDate'
import { statusName } from '@/lib/constants'
import { ThemeChip } from '@/components/shared/ThemeChip'
import { Mic } from '@/components/shared/icons'

/** `library` is the library as it's being looked at, for coming back to. */
export function StoryRow({ story, library }: { story: Story; library: string }) {
  const [top, under] = formatPlate(story)
  const length = tellingTime(story.fullStoryCopy)
  const line = story.shortDescription || story.fullStoryCopy
  return (
    <li>
      <Link
        to={`/story/${story.id}`}
        state={{ library }}
        className="group grid grid-cols-[72px_minmax(0,1fr)] items-start gap-x-4 gap-y-1 border-b border-rule py-[18px] sm:grid-cols-[96px_minmax(0,1fr)_auto] sm:gap-x-6"
      >
        <span className="row-span-2 flex aspect-[4/3] w-full flex-col items-center justify-center rounded-plate bg-plate sm:row-span-1">
          {top ? <span className="text-[17px] leading-[1.15] sm:text-[20px]">{top}</span> : <span className="text-[15px] font-light italic text-graphite">No date</span>}
          {under && <span className="meta">{under}</span>}
        </span>
        <span className="flex min-w-0 flex-col gap-2">
          <span className="break-words text-[22px] leading-[1.2] text-title underline-offset-4 group-hover:underline sm:text-[28px]">{story.title || 'Untitled Story'}</span>
          {line && <span className="line-clamp-2 break-words text-[16px] font-light italic leading-snug text-graphite sm:text-[17px]">{line}</span>}
          {story.tags.length > 0 && <span className="flex flex-wrap gap-1.5">{story.tags.map((t) => <ThemeChip key={t} theme={t} />)}</span>}
        </span>
        <span className="meta col-start-2 flex flex-wrap gap-x-2 sm:col-start-3 sm:flex-col sm:items-end sm:text-right">
          <span>{statusName(story.status)}</span>
          {length && <span>{length} aloud</span>}
          {localDay(new Date(story.createdAt)) === todayISO() && <span>New today</span>}
          {story.audioPath && <span className="flex items-center gap-1"><Mic size={12} />Recorded</span>}
        </span>
      </Link>
    </li>
  )
}
