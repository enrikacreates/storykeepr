import { useState } from 'react'
import type { AllH, Story, StoryInput } from '@/lib/types'
import { ALL_H_ITEMS } from '@/lib/constants'
import { SEVEN_H, type Framework } from '@/lib/frameworks'
import { todayISO } from '@/lib/storyDate'

const from = (story?: Story, framework = SEVEN_H): StoryInput => ({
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
  framework: story?.framework ?? framework,
  frameworkNotes: story?.frameworkNotes ?? {},
})

/** Everything the story page holds while someone writes, and whether it's all been saved. */
export function useStoryDraft(story?: Story, framework?: string) {
  const [draft, setDraft] = useState(() => from(story, framework))
  const [saved, setSaved] = useState(draft)

  const set = (next: Partial<StoryInput>) => setDraft((before) => ({ ...before, ...next }))
  const changed = JSON.stringify(draft) !== JSON.stringify(saved)

  return { draft, set, changed, markSaved: (what: Partial<StoryInput>) => setSaved((before) => ({ ...before, ...what })) }
}

/** What's under each part of a framework, for this story */
export function answersFor(draft: StoryInput, framework: Framework): Record<string, string> {
  if (framework.id !== SEVEN_H) return draft.frameworkNotes[framework.id] ?? {}
  return Object.fromEntries(framework.parts.map(({ key }) => [key, draft[key as AllH] ?? '']))
}

/** The change to make when one part's answer changes */
export function answerPart(draft: StoryInput, framework: Framework, key: string, value: string): Partial<StoryInput> {
  if (framework.id === SEVEN_H) return { [key]: value }
  return { frameworkNotes: { ...draft.frameworkNotes, [framework.id]: { ...draft.frameworkNotes[framework.id], [key]: value } } }
}
