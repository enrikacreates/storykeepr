import { useState } from 'react'
import type { AllH, Story, StoryInput } from '@/lib/types'
import { ALL_H_ITEMS, LEAD_H_ITEMS } from '@/lib/constants'
import { todayISO } from '@/lib/storyDate'

const from = (story?: Story): StoryInput => ({
  title: story?.title ?? '',
  shortDescription: story?.shortDescription ?? '',
  fullStoryCopy: story?.fullStoryCopy ?? '',
  ...(Object.fromEntries(ALL_H_ITEMS.map(({ key }) => [key, story?.[key] ?? ''])) as Record<AllH, string>),
  date: story ? story.date : todayISO(),
  datePrecision: story?.datePrecision ?? 'day',
  dateMeans: story?.dateMeans ?? 'happened',
  status: story?.status ?? 'raw',
  tags: story?.tags ?? [],
  mood: story?.mood ?? '',
})

/** Everything the story page holds while someone writes, and whether it's all been saved. */
export function useStoryDraft(story?: Story) {
  const [draft, setDraft] = useState(() => from(story))
  const [saved, setSaved] = useState(draft)

  const set = (next: Partial<StoryInput>) => setDraft((before) => ({ ...before, ...next }))
  const changed = JSON.stringify(draft) !== JSON.stringify(saved)

  /** The 7H put together, for someone who only wrote those. */
  const fromHs = LEAD_H_ITEMS.filter((h) => draft[h.key]?.trim()).map((h) => `${h.label}: ${draft[h.key]}`).join('\n\n')

  return { draft, set, changed, fromHs, markSaved: (what: Partial<StoryInput>) => setSaved((before) => ({ ...before, ...what })) }
}

export type Draft = StoryInput
