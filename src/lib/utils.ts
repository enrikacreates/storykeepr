import type { HFrameworkItem, StoryInput } from './types'
import { formatStoryDate, localDay } from './storyDate'

/** A moment, like when a story was added, as the day it was for the person. */
export function formatMoment(isoDateTime: string): string {
  return formatStoryDate({ date: localDay(new Date(isoDateTime)), datePrecision: 'day', dateMeans: 'happened' })
}

/** How many of these H's have something in them */
export function writtenHs(story: Pick<StoryInput, HFrameworkItem['key']>, items: HFrameworkItem[]): number {
  return items.filter((h) => story[h.key]?.trim()).length
}
