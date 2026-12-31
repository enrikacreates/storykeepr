/** The two databases, and how records are compared. Used by the scripts beside this one. */
import pg from 'pg'
import { APP } from './app.mjs'

export const TABLES = Object.keys(APP.tables)
export const full = (t) => `"${APP.schema}"."${t}"`

function need(...names) {
  for (const n of names) if (process.env[n]) return process.env[n]
  console.error(`Missing ${names.join(' or ')}.`)
  process.exit(1)
}

/** The new database. Refuses to point at Supabase, so nothing here can write to the shared one. */
export async function openTarget() {
  const url = need('DATABASE_URL')
  if (/supabase/i.test(new URL(url).hostname)) {
    console.error(`DATABASE_URL points at Supabase. These scripts only write to ${APP.name}'s own database.`)
    process.exit(1)
  }
  const db = new pg.Client({ connectionString: url })
  await db.connect()
  return db
}

/** The old one, inside The Daily Story's Supabase. Only ever sends GET, so it can't change a thing.
 *  Needs the secret key: the public one hides records, and the copy would quietly miss them. */
export function openSource() {
  const url = need('SUPABASE_URL', 'VITE_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_URL').replace(/\/$/, '')
  const key = need('SUPABASE_SECRET_KEY', 'SUPABASE_SERVICE_ROLE_KEY')
  return async function rows(table) {
    const out = []
    const page = 500
    for (let at = 0; ; at += page) {
      const res = await fetch(`${url}/rest/v1/${table}?select=*&order=${APP.tables[table].join(',')}&limit=${page}&offset=${at}`, {
        headers: { apikey: key, Authorization: `Bearer ${key}`, 'Accept-Profile': APP.schema, Accept: 'application/json' },
      })
      if (!res.ok) throw new Error(`Reading ${table} failed: ${res.status}`)
      const got = await res.json()
      out.push(...got)
      if (got.length < page) return out
    }
  }
}

/** Saves a list of old records in the new database, exactly as they were. Returns how many went in. */
export async function save(db, table, list, { skipExisting = false } = {}) {
  if (!list.length) return 0
  const { rows } = await db.query('select column_name as c from information_schema.columns where table_schema = $1 and table_name = $2', [APP.schema, table])
  const here = new Set(rows.map((r) => r.c))
  const cols = [...new Set(list.flatMap((r) => Object.keys(r)))]
  const lost = cols.filter((c) => !here.has(c) && list.some((r) => r[c] !== null))
  if (lost.length) throw new Error(`${table}: the new database has no place for ${lost.join(', ')}`)
  const names = cols.filter((c) => here.has(c)).map((c) => `"${c}"`).join(', ')
  const res = await db.query(
    `insert into ${full(table)} (${names}) select ${names} from json_populate_recordset(null::${full(table)}, $1::json)${skipExisting ? ' on conflict do nothing' : ''}`,
    [JSON.stringify(list)],
  )
  return res.rowCount
}

/** The same value always reads the same, whatever order its fields came in or how a date was written. */
export function canon(v) {
  if (Array.isArray(v)) return `[${v.map(canon).join(',')}]`
  if (v && typeof v === 'object') return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(',')}}`
  if (typeof v === 'string' && /^\d{4}-\d\d-\d\d[T ]\d\d:\d\d:\d\d(\.\d+)?([+-]\d\d(:?\d\d)?|Z)$/.test(v)) {
    const [, frac = ''] = v.match(/\.(\d+)/) ?? []
    return `t:${Math.floor(Date.parse(v) / 1000)}.${frac.replace(/0+$/, '')}`
  }
  return JSON.stringify(v ?? null)
}

export const keyOf = (table, r) => APP.tables[table].map((k) => r[k]).join(' ')

/** What differs between the two lists. Names the table and key, never what's in a record. */
export function differences(table, old, now) {
  const problems = []
  const left = new Map(now.map((r) => [keyOf(table, r), r]))
  for (const r of old) {
    const k = keyOf(table, r)
    const m = left.get(k)
    left.delete(k)
    if (!m) problems.push(`${table} ${k}: missing`)
    else {
      const cols = [...new Set([...Object.keys(r), ...Object.keys(m)])].filter((c) => canon(r[c]) !== canon(m[c]))
      if (cols.length) problems.push(`${table} ${k}: different in ${cols.join(', ')}`)
    }
  }
  for (const k of left.keys()) problems.push(`${table} ${k}: only in the new database`)
  return problems
}
