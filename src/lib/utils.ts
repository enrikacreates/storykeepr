import { formatStoryDate, localDay } from './storyDate'

/** A moment, like when a story was added, as the day it was for the person. */
export function formatMoment(isoDateTime: string): string {
  return formatStoryDate({ date: localDay(new Date(isoDateTime)), datePrecision: 'day', dateMeans: 'happened' })
}
