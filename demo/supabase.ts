/**
 * Stands in for src/lib/supabase.ts on the test page. Requests go through the
 * app's real src/lib/ownDb.ts and are answered here, from a list in the page,
 * with the same date rules as database/story-library.sql.
 */
import { createDb } from '../src/lib/ownDb'
import { SAMPLES, TEAM } from './stories'

type Row = Record<string, unknown>
export let rows: Row[] = SAMPLES
export function restore(saved: Row[]) { rows = saved }

const BLANK: Row = {
  short_description: '', full_story_copy: '', hope: '', hangup: '', handle: '', heart: '', hindsight: '', hook: null, humor: null, humility: null,
  hidden_heroes: null, humdrum: null, headspace: null, happenstance: null, human_nature: null, audio_path: null, tags: [], mood: null,
  date_precision: 'day', date_means: 'happened', status: 'raw',
}
const fits = (r: Row) => {
  const date = r.date as string | null
  if (r.date_precision === 'none') return date === null
  return !!date && (r.date_precision === 'day' || date.endsWith(r.date_precision === 'month' ? '-01' : '-01-01'))
}

interface Asked { action: string; filters: [string, string, unknown][]; values?: Row }
function answer({ action, filters, values }: Asked): { data: Row[] } | { error: { code: string; message: string } } {
  const picked = rows.filter((r) => filters.every(([, col, v]) => r[col] === v))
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

const realFetch = window.fetch.bind(window)
window.fetch = async (input, init) => {
  if (input !== '/api/db') return realFetch(input, init)
  const out = answer(JSON.parse(String(init?.body)))
  return new Response(JSON.stringify(out), { status: 'error' in out ? 400 : 200 })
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
