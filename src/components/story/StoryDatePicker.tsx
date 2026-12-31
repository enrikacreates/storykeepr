import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { EARLIEST_YEAR, MONTHS, formatStoryDate, makeStoryDate, todayISO, type DateMeans, type DatePrecision, type StoryDate } from '@/lib/storyDate'

const CHOICES: { key: DatePrecision; label: string }[] = [
  { key: 'day', label: 'The exact day' },
  { key: 'month', label: 'A month and year' },
  { key: 'year', label: 'Just the year' },
  { key: 'none', label: 'Not sure yet' },
]
const MEANS: { key: DateMeans; label: string }[] = [
  { key: 'written', label: 'I wrote it then' },
  { key: 'happened', label: 'It happened then' },
]

interface StoryDatePickerProps {
  /** What to start from. Changes after that stay in here until they make a whole date. */
  start: StoryDate
  /** Null while the date isn't finished, so nothing half-filled gets saved. */
  onChange: (date: StoryDate | null) => void
}

const field = 'min-h-12 bg-bg-cream rounded-md px-4 text-label text-text-heading focus:outline-none'

export function StoryDatePicker({ start, onChange }: StoryDatePickerProps) {
  const known = start.datePrecision
  const [precision, setPrecision] = useState(known)
  const [means, setMeans] = useState(start.dateMeans)
  const [parts, setParts] = useState({
    day: known === 'day' ? start.date ?? '' : '',
    month: known === 'day' || known === 'month' ? Number(start.date?.slice(5, 7)) : 0,
    year: start.date?.slice(0, 4) ?? '',
  })

  const build = (p: DatePrecision, x: typeof parts, m: DateMeans) =>
    makeStoryDate(p, { day: x.day, month: x.month, year: /^\d{4}$/.test(x.year) ? Number(x.year) : undefined }, m)

  const change = (next: { precision?: DatePrecision; parts?: Partial<typeof parts>; means?: DateMeans }) => {
    const p = next.precision ?? precision
    const x = { ...parts, ...next.parts }
    const m = next.means ?? means
    setPrecision(p)
    setParts(x)
    setMeans(m)
    onChange(build(p, x, m))
  }

  const whole = build(precision, parts, means)

  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">How much of the date do you know?</legend>
        {CHOICES.map((c) => (
          <label
            key={c.key}
            className={`min-h-13 flex items-center gap-3.5 px-4 rounded-md text-label font-semibold cursor-pointer transition-colors has-focus-visible:shadow-[var(--state-focus-ring)] ${
              precision === c.key ? 'bg-surface-mint text-primary-teal' : 'bg-bg-white text-text'
            }`}
          >
            <input
              type="radio"
              name="date-precision"
              checked={precision === c.key}
              onChange={() => change({ precision: c.key })}
              className="w-5 h-5 m-0 shrink-0 accent-primary-teal"
            />
            {c.label}
          </label>
        ))}
      </fieldset>

      <div className="bg-bg-white rounded-lg shadow-card p-5 flex flex-col gap-4">
        <p aria-live="polite" className="flex items-center gap-3 font-display text-h3 font-medium text-text-heading">
          <CalendarDays size={24} className="text-primary-teal shrink-0" />
          {whole ? formatStoryDate(whole) : 'When was it?'}
        </p>

        {precision === 'day' && (
          <input
            type="date"
            aria-label="Day"
            value={parts.day}
            max={todayISO()}
            min={`${EARLIEST_YEAR}-01-01`}
            // The month and year come along, for anyone who then picks one of those.
            onChange={(e) => change({ parts: e.target.value
              ? { day: e.target.value, month: Number(e.target.value.slice(5, 7)), year: e.target.value.slice(0, 4) }
              : { day: '' } })}
            className={`${field} w-full`}
          />
        )}
        {(precision === 'month' || precision === 'year') && (
          <div className="flex flex-wrap gap-2">
            {precision === 'month' && (
              <select aria-label="Month" value={parts.month} onChange={(e) => change({ parts: { month: Number(e.target.value) } })} className={`${field} flex-1 basis-36`}>
                <option value={0} disabled>Month</option>
                {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
            )}
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              aria-label="Year"
              placeholder="Year"
              value={parts.year}
              onChange={(e) => change({ parts: { year: e.target.value.replace(/\D/g, '') } })}
              className={`${field} flex-1 basis-24 min-w-0`}
            />
          </div>
        )}
        {!whole && (
          <p className="text-caption text-text-muted">
            Fill in a date up to today, or pick "Not sure yet" and add it any time.
          </p>
        )}

        {precision === 'none' ? (
          <p className="text-caption text-text-muted">It waits under "No date yet" until you remember.</p>
        ) : (
          <div role="group" aria-label="What this date means" className="flex flex-wrap gap-2">
            {MEANS.map((m) => (
              <button
                key={m.key}
                type="button"
                aria-pressed={means === m.key}
                onClick={() => change({ means: m.key })}
                className={`min-h-11 px-4 rounded-pill text-caption font-semibold transition-colors ${
                  means === m.key ? 'bg-primary-teal text-text-inverse' : 'bg-bg-cream text-text'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
