import { useState } from 'react'
import { DATE_MEANS, EARLIEST_YEAR, MONTHS, formatStoryDate, makeStoryDate, todayISO, type DateMeans, type DatePrecision, type StoryDate } from '@/lib/storyDate'
import { Toggle } from '@/components/shared/Toggle'

const CHOICES: { key: DatePrecision; label: string }[] = [
  { key: 'day', label: 'The exact day' },
  { key: 'month', label: 'A month and year' },
  { key: 'year', label: 'Just the year' },
  { key: 'none', label: 'Not sure yet' },
]

interface StoryDatePickerProps {
  /** What to start from. Changes after that stay in here until they make a whole date. */
  start: StoryDate
  /** Null while the date isn't finished, so nothing half-filled gets saved. */
  onChange: (date: StoryDate | null) => void
}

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
    <div className="flex flex-col gap-6 font-sans text-[13px]">
      <p aria-live="polite" className="font-serif text-[26px] leading-tight">{whole ? formatStoryDate(whole) : 'When was it?'}</p>

      <fieldset className="flex flex-col border-t border-rule">
        <legend className="sr-only">How much of the date do you know?</legend>
        {CHOICES.map((c) => (
          <label key={c.key} className={`flex min-h-12 cursor-pointer items-center gap-3 border-b border-rule text-[15px] ${precision === c.key ? 'text-ink' : 'text-graphite'}`}>
            <input
              type="radio"
              name="date-precision"
              checked={precision === c.key}
              onChange={() => change({ precision: c.key })}
              className="m-0 h-[18px] w-[18px] shrink-0 accent-title"
            />
            {c.label}
          </label>
        ))}
      </fieldset>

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
          className="field"
        />
      )}
      {(precision === 'month' || precision === 'year') && (
        <div className="flex gap-4">
          {precision === 'month' && (
            <select aria-label="Month" value={parts.month} onChange={(e) => change({ parts: { month: Number(e.target.value) } })} className="field flex-1">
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
            className="field min-w-0 flex-1"
          />
        </div>
      )}
      {!whole && <p className="text-graphite">Fill in a date up to today, or pick "Not sure yet" and add it any time.</p>}

      {precision === 'none' ? (
        <p className="text-graphite">It waits under "No date yet" until you remember.</p>
      ) : (
        <div className="flex flex-col gap-3">
          <span aria-hidden="true" className="label">The date is when it</span>
          <Toggle label="The date is when it" choices={DATE_MEANS} value={means} onChange={(m) => change({ means: m })} />
        </div>
      )}
    </div>
  )
}
