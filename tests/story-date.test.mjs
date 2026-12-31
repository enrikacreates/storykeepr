/** The date rules on their own. Needs no database. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { byYear, formatStoryDate, formatWithinYear, localDay, makeStoryDate, tellingTime } from '../src/lib/storyDate.ts'

const today = '2026-12-31'
const make = (precision, parts = {}) => makeStoryDate(precision, parts, 'written', today)

test('a date says only what is known', () => {
  const say = (p, parts) => { const d = make(p, parts); return [formatStoryDate(d), formatWithinYear(d)] }
  assert.deepEqual(say('day', { day: '2023-03-08' }), ['March 8, 2023', 'Mar 8'])
  assert.deepEqual(say('month', { month: 5, year: 2021 }), ['May 2021', 'May'])
  assert.deepEqual(say('year', { year: 2019 }), ['2019', 'Year only'])
  assert.deepEqual(say('none'), ['No date yet', ''])
})

test('half a date, a day that never was, or one still to come is not a date', () => {
  for (const [p, parts] of [['day', {}], ['day', { day: '2021-02-30' }], ['day', { day: '2027-01-01' }], ['day', { day: '0021-05-01' }], ['month', { year: 2021 }], ['month', { month: 0, year: 2021 }], ['month', { month: 13, year: 2021 }], ['year', {}], ['year', { year: 202 }], ['year', { year: 2027 }]]) {
    assert.equal(make(p, parts), null, `${p} ${JSON.stringify(parts)}`)
  }
  assert.ok(make('day', { day: today }) && make('month', { month: 12, year: 2026 }) && make('year', { year: 2026 }) && make('day', { day: '2024-02-29' }))
})

test('the library runs newest first, with the vaguer dates after the days in them', () => {
  const s = (name, p, parts, createdAt = '2026-12-31T10:00:00Z') => ({ name, createdAt, ...make(p, parts) })
  const mixed = [
    s('no date, added first', 'none', {}, '2026-01-01T10:00:00Z'), s('2021 only', 'year', { year: 2021 }), s('May 2021', 'month', { month: 5, year: 2021 }),
    s('May 1', 'day', { day: '2021-05-01' }), s('Jan 1', 'day', { day: '2021-01-01' }), s('June 2', 'day', { day: '2021-06-02' }), s('no date', 'none'), s('2026', 'day', { day: '2026-12-30' }),
  ]
  assert.deepEqual(byYear(mixed).map((g) => [g.year, g.stories.map((x) => x.name)]), [
    ['2026', ['2026']],
    ['2021', ['June 2', 'May 1', 'May 2021', 'Jan 1', '2021 only']],
    [null, ['no date', 'no date, added first']],
  ])
})

test('today is the day it is here, late in the evening too', () => {
  assert.equal(localDay(new Date(2026, 11, 31, 23, 30)), '2026-12-31')
})

test('telling time', () => {
  const words = (n) => Array(n).fill('word').join(' ')
  assert.deepEqual([0, 3, 93, 140, 245, 420].map((n) => tellingTime(words(n))), ['', '5 sec', '40 sec', '1 min', '1 min 45', '3 min'])
})
