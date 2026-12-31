/**
 * Stands in for src/lib/supabase.ts on the test page. Requests go through the
 * app's real src/lib/ownDb.ts and are answered here, from a list in the page,
 * with the same date rules as database/story-library.sql.
 */
import { createDb } from '../src/lib/ownDb'
import { sampleReply } from './coach'
import { SAMPLES, TEAM } from './stories'

type Row = Record<string, unknown>
export let rows: Row[] = SAMPLES
/** Added frameworks and the coach's replies */
export let others: Record<string, Row[]> = { frameworks: [], coach_replies: [] }
export function restore(saved: Row[], more?: typeof others) { rows = saved; if (more) others = more }

const BLANK: Row = {
  short_description: '', full_story_copy: '', hope: '', hangup: '', handle: '', heart: '', hindsight: '', hook: null, humor: null, humility: null,
  hidden_heroes: null, humdrum: null, headspace: null, happenstance: null, human_nature: null, audio_path: null, tags: [], mood: null,
  date_precision: 'day', date_means: 'happened', status: 'raw', framework: '7h', framework_notes: {},
}
const fits = (r: Row) => {
  const date = r.date as string | null
  if (r.date_precision === 'none') return date === null
  return !!date && (r.date_precision === 'day' || date.endsWith(r.date_precision === 'month' ? '-01' : '-01-01'))
}

interface Asked { table: string; action: string; filters: [string, string, unknown][]; values?: Row }
const matching = (list: Row[], filters: Asked['filters']) => list.filter((r) => filters.every(([, col, v]) => r[col] === v))
function answerOther({ table, action, filters, values }: Asked): { data: Row[] } {
  const at = new Date().toISOString()
  const list = others[table]
  let picked = matching(list, filters)
  if (action === 'insert') { picked = [{ id: crypto.randomUUID(), created_at: at, ...values }]; others[table] = [...list, ...picked] }
  if (action === 'update') { const was = picked; picked = was.map((r) => ({ ...r, ...values })); others[table] = list.map((r) => picked[was.indexOf(r)] ?? r) }
  if (action === 'delete') others[table] = list.filter((r) => !picked.includes(r))
  if (table === 'coach_replies') picked = [...picked].reverse()
  return { data: picked }
}
function answer(asked: Asked): { data: Row[] } | { error: { code: string; message: string } } {
  if (asked.table !== 'stories') return answerOther(asked)
  const { action, filters, values } = asked
  const picked = matching(rows, filters)
  const at = new Date().toISOString()
  if (action === 'insert') picked.splice(0, Infinity, { ...BLANK, created_at: at, updated_at: at, ...values })
  if (action === 'update') picked.forEach((r, i) => { picked[i] = { ...r, ...values, updated_at: at } })
  if (action === 'insert' || action === 'update') {
    if (!picked.every(fits)) return { error: { code: '23514', message: "That date doesn't fit together." } }
    rows = [...rows.filter((r) => !picked.some((p) => p.id === r.id)), ...picked]
  }
  if (action === 'delete') rows = rows.filter((r) => !picked.includes(r))
  return { data: picked }
}

const json = (value: object, status = 200) => new Response(JSON.stringify(value), { status })
const realFetch = window.fetch.bind(window)
window.fetch = async (input, init) => {
  if (input === '/api/coach') {
    if (init?.method === 'GET') return json({ on: true })
    const ask = JSON.parse(String(init?.body))
    await new Promise((r) => setTimeout(r, 1200))
    const { data } = answerOther({ table: 'coach_replies', action: 'insert', filters: [], values: { story_id: ask.storyId, framework: ask.framework.id, asked: ask.asked.trim(), reply: sampleReply(ask) } })
    return json({ data: data[0] })
  }
  if (input !== '/api/db') return realFetch(input, init)
  const out = answer(JSON.parse(String(init?.body)))
  return json(out, 'error' in out ? 400 : 200)
}

export const storyDb = createDb('/api/db', async () => 'test')

const session = { access_token: 'test', user: { id: 'you', user_metadata: { full_name: 'Enrika' } } }
const one = (row: Row) => {
  const q = { select: () => q, eq: () => q, limit: () => q, single: async () => ({ data: row }) }
  return q
}
export const supabase = {
  auth: {
    getSession: async () => ({ data: { session } }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    signOut: async () => {}, // nobody is signed in here, so there's nothing to sign out of
  },
  from: (table: string) => one(table === 'teams' ? { id: TEAM, name: 'Test' } : { team_id: TEAM, user_id: 'you' }),
  storage: { from: () => ({ upload: async () => ({ error: null }), createSignedUrl: async () => ({ data: null, error: null }), remove: async () => ({ error: null }) }) },
}
