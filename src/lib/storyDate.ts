/**
 * When a story is from. It can be a day, a month, a year, or not known yet, and
 * it says whether that's when the story happened or when it was written.
 * The day a story was added is `createdAt`, and nothing here touches it.
 */
export type DatePrecision = 'day' | 'month' | 'year' | 'none'
export type DateMeans = 'happened' | 'written'

export interface StoryDate {
  /** A month is kept as its 1st, a year as its January 1st. Null when not known. */
  date: string | null
  datePrecision: DatePrecision
  dateMeans: DateMeans
}

export const EARLIEST_YEAR = 1900
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const two = (n: number) => String(n).padStart(2, '0')
const split = (iso: string) => iso.split('-').map(Number) as [number, number, number]

/** Today where the person is, not in London. */
export function todayISO(now = new Date()): string {
  return localDay(now)
}

export function localDay(at: Date): string {
  return `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`
}

/** Puts a date together from what's known. Null if it's incomplete, not a real day, or still to come. */
export function makeStoryDate(
  datePrecision: DatePrecision,
  parts: { day?: string; month?: number; year?: number },
  dateMeans: DateMeans,
  today = todayISO(),
): StoryDate | null {
  if (datePrecision === 'none') return { date: null, datePrecision, dateMeans }

  let date: string
  if (datePrecision === 'day') {
    if (!/^\d{4}-\d\d-\d\d$/.test(parts.day ?? '')) return null
    date = parts.day!
    const [y, m, d] = split(date)
    const real = new Date(y, m - 1, d)
    if (real.getMonth() !== m - 1 || real.getDate() !== d) return null
  } else {
    if (!Number.isInteger(parts.year)) return null
    if (datePrecision === 'month' && !(parts.month! >= 1 && parts.month! <= 12)) return null
    date = `${String(parts.year).padStart(4, '0')}-${datePrecision === 'month' ? two(parts.month!) : '01'}-01`
  }
  if (split(date)[0] < EARLIEST_YEAR || date > today) return null
  return { date, datePrecision, dateMeans }
}

/** "December 30, 2026", "May 2021", "2019" or "No date yet" */
export function formatStoryDate({ date, datePrecision }: StoryDate): string {
  if (!date || datePrecision === 'none') return 'No date yet'
  const [y, m, d] = split(date)
  if (datePrecision === 'year') return String(y)
  if (datePrecision === 'month') return `${MONTHS[m - 1]} ${y}`
  return `${MONTHS[m - 1]} ${d}, ${y}`
}

/** The same, for a list that already shows the year: "Dec 30", "May" or "Year only" */
export function formatWithinYear({ date, datePrecision }: StoryDate): string {
  if (!date || datePrecision === 'none') return ''
  const [, m, d] = split(date)
  if (datePrecision === 'year') return 'Year only'
  if (datePrecision === 'month') return MONTHS[m - 1]
  return `${MONTHS[m - 1].slice(0, 3)} ${d}`
}

/** Newest first. A story with only a month or a year comes after the days in it. No date comes last. */
export function newestFirst<T extends StoryDate & { createdAt: string }>(a: T, b: T): number {
  const desc = (x: string, y: string) => (x === y ? 0 : x > y ? -1 : 1)
  if (!a.date || !b.date) return a.date ? -1 : b.date ? 1 : desc(a.createdAt, b.createdAt)
  // "2021-05-09" > "2021-05" > "2021", so what's known does the sorting.
  const known = (s: T) => s.date!.slice(0, s.datePrecision === 'year' ? 4 : s.datePrecision === 'month' ? 7 : 10)
  return desc(known(a), known(b)) || desc(a.createdAt, b.createdAt)
}

/** Stories under their year, newest year first, then the ones with no date (year: null). */
export function byYear<T extends StoryDate & { createdAt: string }>(stories: T[]): { year: string | null; stories: T[] }[] {
  const groups: { year: string | null; stories: T[] }[] = []
  for (const story of [...stories].sort(newestFirst)) {
    const year = story.date?.slice(0, 4) ?? null
    const last = groups.at(-1)
    if (last?.year === year) last!.stories.push(story)
    else groups.push({ year, stories: [story] })
  }
  return groups
}

/** About how long it takes to tell aloud: "40 sec", "1 min 45", "3 min". Empty with no words. */
export function tellingTime(text: string): string {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  if (!words) return ''
  const seconds = (words / 140) * 60
  if (seconds < 57.5) return `${Math.max(5, Math.round(seconds / 5) * 5)} sec`
  const total = Math.round(seconds / 15) * 15
  return `${Math.floor(total / 60)} min${total % 60 ? ` ${total % 60}` : ''}`
}
