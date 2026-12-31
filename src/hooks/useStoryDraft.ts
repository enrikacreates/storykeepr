import { useState } from 'react'
import type { AllH, Story, StoryInput, StoryStatus } from '@/lib/types'
import { ALL_H_ITEMS, LEAD_H_ITEMS } from '@/lib/constants'
import { todayISO, type StoryDate } from '@/lib/storyDate'

type Hs = Record<AllH, string>
const hsOf = (story?: Story) => Object.fromEntries(ALL_H_ITEMS.map(({ key }) => [key, story?.[key] ?? ''])) as Hs

/** Everything an editor holds while someone writes. All three editors share it. */
export function useStoryDraft(story?: Story) {
  const [title, setTitle] = useState(story?.title ?? '')
  const [shortDescription, setShortDescription] = useState(story?.shortDescription ?? '')
  const [fullStoryCopy, setFullStoryCopy] = useState(story?.fullStoryCopy ?? '')
  const [hs, setHs] = useState(() => hsOf(story))
  const [tags, setTags] = useState(story?.tags ?? [])
  const [mood, setMood] = useState(story?.mood ?? '')
  const [status, setStatus] = useState<StoryStatus>(story?.status ?? 'raw')
  // Where the date starts, and where it is now. Null while it's half filled in.
  const [startDate] = useState<StoryDate>(() => story ?? { date: todayISO(), datePrecision: 'day', dateMeans: 'happened' })
  const [storyDate, setStoryDate] = useState<StoryDate | null>(startDate)

  const setH = (key: AllH, value: string) => setHs((before) => ({ ...before, [key]: value }))

  /** The 7H put together, for someone who only wrote those. */
  const fromHs = LEAD_H_ITEMS.filter((h) => hs[h.key].trim()).map((h) => `${h.label}: ${hs[h.key]}`).join('\n\n')

  /** What gets saved, or null while the date isn't finished. An emptied field is sent as empty, so clearing it sticks. */
  const toInput = (): StoryInput | null => storyDate && {
    title: title.trim() || 'Untitled Story',
    date: storyDate.date,
    datePrecision: storyDate.datePrecision,
    dateMeans: storyDate.dateMeans,
    status,
    shortDescription,
    fullStoryCopy,
    ...hs,
    tags,
    mood,
  }

  return {
    title, setTitle, shortDescription, setShortDescription, fullStoryCopy, setFullStoryCopy,
    hs, setH, fromHs, tags, setTags, mood, setMood, status, setStatus,
    startDate, storyDate, setStoryDate, toInput,
  }
}

export type StoryDraft = ReturnType<typeof useStoryDraft>
