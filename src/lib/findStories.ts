import type { Story } from './types'
import { ALL_H_ITEMS, STATUSES } from './constants'
import { CHECKED } from './frameworks'
import { formatStoryDate } from './storyDate'

export interface Look { q: string; show: string; year: string; theme: string; view: string }

/** Everything written in a story, so any word in it finds it. */
const words = (s: Story) =>
  [s.title, s.shortDescription, s.fullStoryCopy, s.mood, formatStoryDate(s), ...s.tags, ...ALL_H_ITEMS.map((h) => s[h.key]), ...Object.values(s.frameworkNotes).flatMap((n) => Object.values(n)).filter((n) => n !== CHECKED)]
    .filter(Boolean).join('\n').toLowerCase()

/** The stories that fit, in the order they came (by date), or the most ready first. */
export function findStories(stories: Story[], { q, show, year, theme, view }: Look): Story[] {
  const asked = q.trim().toLowerCase()
  const found = stories.filter((s) =>
    (!asked || words(s).includes(asked)) &&
    (!show || (show === 'undated' ? !s.date : s.status === show)) &&
    (!year || s.date?.startsWith(year)) &&
    (!theme || s.tags.includes(theme)))
  if (view !== 'ready') return found
  const step = (s: Story) => STATUSES.findIndex((x) => x.key === s.status)
  return [...found].sort((a, b) => step(b) - step(a))
}
