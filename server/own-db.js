/**
 * The app's own database, behind one door.
 *
 * The browser can't talk to Neon directly, so it sends a small description of
 * what it wants ("these columns, from this table, where team_id is X") and this
 * file turns it into SQL. The same file is used in Crushit and Hummingbird:
 * what differs between apps is the config passed to `createHandler`.
 *
 * Who can see what is decided by the DATABASE, not here. Every request runs as
 * the powerless role `app_user`, with the signed-in person's id attached, and
 * the row rules in database/schema.sql do the rest. A mistake in this file can
 * give an error, but it can't show one person another person's records.
 *
 * Sign-in still lives in The Daily Story's Supabase project. When it moves,
 * `whoIs` is the only thing here that changes.
 */
import pg from 'pg'

let pool
export function getPool() {
  if (!pool) {
    if (!process.env.DATABASE_URL) throw new Refused(503, 'no_database', 'The database is not connected yet.')
    pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000 })
    pool.on('error', (e) => console.error('own-db: idle connection dropped:', e.message))
  }
  return pool
}

export class Refused extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

/** Runs `work` as the signed-in person, all or nothing. */
export async function asPerson(userId, work) {
  const client = await getPool().connect()
  let broken
  try {
    await client.query('begin; set local role app_user')
    await client.query("select set_config('app.user_id', $1, true)", [userId])
    const out = await work(client)
    await client.query('commit')
    return out
  } catch (e) {
    await client.query('rollback').catch((r) => { broken = r })
    throw e
  } finally {
    client.release(broken)
  }
}

// ----- Who is asking -----

const known = new Map() // token -> { id, until }. Saves asking Supabase on every tap.
const REMEMBER_MS = 60_000

export async function whoIs(req, { supabaseUrl, supabaseKey }) {
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim()
  if (!token) throw new Refused(401, 'no_token', 'Sign in first.')
  const hit = known.get(token)
  if (hit && hit.until > Date.now()) return { id: hit.id, token }
  known.delete(token)

  let res
  try {
    res = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { Authorization: `Bearer ${token}`, apikey: supabaseKey } })
  } catch {
    throw new Refused(503, 'auth_unreachable', "Couldn't check your sign-in. Try again.")
  }
  if (res.status >= 500) throw new Refused(503, 'auth_unreachable', "Couldn't check your sign-in. Try again.")
  if (!res.ok) throw new Refused(401, 'bad_token', 'Your sign-in has run out. Sign in again.')
  const { id } = await res.json()
  if (!/^[0-9a-f-]{36}$/i.test(id || '')) throw new Refused(401, 'bad_token', 'Your sign-in has run out. Sign in again.')
  if (known.size > 500) known.clear()
  known.set(token, { id, until: Date.now() + REMEMBER_MS })
  return { id, token }
}

// ----- Turning a request into SQL -----

const NAME = /^[a-z_][a-z0-9_]{0,62}$/
function ident(name) {
  if (typeof name !== 'string' || !NAME.test(name)) throw new Refused(400, 'bad_name', 'That request has a name in it that is not allowed.')
  return `"${name}"`
}
const names = (list) => String(list).split(',').map((s) => ident(s.trim()))

/** "*, tags(id), hearts(count)" -> [{col:'*'}, {embed:'tags', cols:'id'}, ...] */
function parseSelect(text) {
  const parts = []
  let depth = 0
  let from = 0
  const s = String(text || '*')
  for (let i = 0; i <= s.length; i++) {
    if (s[i] === '(') depth++
    else if (s[i] === ')') depth--
    if (i === s.length || (s[i] === ',' && depth === 0)) {
      const part = s.slice(from, i).trim()
      from = i + 1
      const m = part.match(/^([a-z_]+)\(([^()]*)\)$/)
      parts.push(m ? { embed: m[1], cols: m[2].trim() } : { col: part })
    }
  }
  return parts
}

const columns = (cols, alias) => (cols === '*' ? `${alias}.*` : names(cols).map((c) => `${alias}.${c}`).join(', '))

function selectList(text, table, app) {
  return parseSelect(text).map((p) => {
    if (p.col) return p.col === '*' ? 't.*' : `t.${ident(p.col)}`
    const key = app.links?.[table]?.[p.embed]
    if (!key) throw new Refused(400, 'bad_link', `${table} has no link to ${p.embed}.`)
    const child = `${app.schema}.${ident(p.embed)}`
    const where = `where c.${ident(key)} = t.id`
    if (p.cols === 'count') return `(select json_build_array(json_build_object('count', count(*))) from ${child} c ${where}) as ${ident(p.embed)}`
    return `coalesce((select json_agg(x) from (select ${columns(p.cols, 'c')} from ${child} c ${where}) x), '[]'::json) as ${ident(p.embed)}`
  }).join(', ')
}

export function toSql(q, app) {
  if (!q || typeof q !== 'object') throw new Refused(400, 'bad_request', 'That request is empty.')
  if (!Object.hasOwn(app.tables, q.table)) throw new Refused(400, 'bad_table', 'There is no such list.')
  const allowed = app.tables[q.table]
  if (!allowed.includes(q.action)) throw new Refused(403, 'not_allowed', 'That list can only be read.')
  for (const list of [q.filters, q.order]) {
    if (list !== undefined && !(Array.isArray(list) && list.every(Array.isArray))) throw new Refused(400, 'bad_request', "That request couldn't be read.")
  }
  const full = `${app.schema}.${ident(q.table)}`
  const params = []
  const p = (v) => `$${params.push(v)}`

  const wheres = (q.filters || []).map(([op, col, value]) => {
    const c = `t.${ident(col)}`
    if (op === 'eq') return `${c} = ${p(value ?? null)}`
    // Through text, so one list works for ids, words and numbers alike.
    if (op === 'in') return `${c}::text = any(${p((Array.isArray(value) ? value : []).map(String))}::text[])`
    throw new Refused(400, 'bad_filter', 'That request has a filter that is not allowed.')
  })
  const where = wheres.length ? ` where ${wheres.join(' and ')}` : ''
  const all = (sql) => `select coalesce(json_agg(r), '[]'::json) as rows from (${sql}) r`

  if (q.action === 'select') {
    if (q.head) return { text: `select count(*)::int as count, '[]'::json as rows from ${full} t${where}`, params }
    const order = (q.order || []).map(([col, asc]) => `t.${ident(col)} ${asc ? 'asc' : 'desc nulls first'}`)
    const limit = Math.min(Math.max(Number.parseInt(q.limit, 10) || 5000, 1), 5000)
    return { text: all(`select ${selectList(q.select, q.table, app)} from ${full} t${where}${order.length ? ` order by ${order.join(', ')}` : ''} limit ${limit}`), params }
  }

  const back = q.select ? selectList(q.select, q.table, app) : null
  const finish = (sql) => (back
    ? { text: `with t as (${sql} returning t.*) ${all(`select ${back} from t`)}`, params }
    : { text: `with t as (${sql} returning 1) select '[]'::json as rows from (select count(*) from t) n`, params })

  if (q.action === 'delete') {
    if (!where) throw new Refused(400, 'no_filter', 'Say which ones to delete.')
    return finish(`delete from ${full} t${where}`)
  }

  const rows = Array.isArray(q.values) ? q.values : [q.values]
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r || {}).filter((k) => r[k] !== undefined)))]
  if (!rows.length || !cols.length) throw new Refused(400, 'no_values', 'There is nothing to save.')
  const list = cols.map(ident)

  if (q.action === 'update') {
    if (!where) throw new Refused(400, 'no_filter', 'Say which ones to change.')
    const v = p(JSON.stringify(rows[0]))
    return finish(`update ${full} t set ${list.map((c) => `${c} = v.${c}`).join(', ')} from json_populate_record(null::${full}, ${v}::json) v${where}`)
  }

  const v = p(JSON.stringify(rows))
  let sql = `insert into ${full} as t (${list.join(', ')}) select ${list.map((c) => `v.${c}`).join(', ')} from json_populate_recordset(null::${full}, ${v}::json) v`
  if (q.action === 'upsert') {
    const keys = names(q.onConflict || 'id')
    const rest = list.filter((c) => !keys.includes(c))
    sql += ` on conflict (${keys.join(', ')}) do ${q.ignoreDuplicates || !rest.length ? 'nothing' : `update set ${rest.map((c) => `${c} = excluded.${c}`).join(', ')}`}`
  } else if (q.action !== 'insert') {
    throw new Refused(400, 'bad_action', 'That request is not one this app makes.')
  }
  return finish(sql)
}

// ----- The door itself -----

/**
 * @param app.schema   where the tables live, e.g. 'crushit'
 * @param app.tables   { name: ['select', 'insert', ...] }: what may be done to each
 * @param app.links    { parent: { child: 'child_column_pointing_at_parent' } }
 * @param app.origins  other sites allowed to call this from a browser
 * @param app.before   runs once the person is known, before their request
 */
export function createHandler(app) {
  return async function handler(req, res) {
    const origin = req.headers.origin
    res.setHeader('Vary', 'Origin')
    res.setHeader('Cache-Control', 'no-store')
    if (origin && app.origins?.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin)
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
      res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type')
      res.setHeader('Access-Control-Max-Age', '86400')
    }
    if (req.method === 'OPTIONS') return res.status(204).end()
    // Open /api/db in a browser to see whether the database answers. Asks as
    // nobody, so it can only ever say yes or no.
    if (req.method === 'GET') {
      try {
        await asPerson('', (c) => c.query(`select 1 from ${app.schema}.${ident(Object.keys(app.tables)[0])} limit 1`))
        return res.status(200).json({ ok: true })
      } catch (e) {
        console.error('own-db: not answering:', e?.code || '', e?.message || e)
        return res.status(503).json({ ok: false })
      }
    }
    if (req.method !== 'POST') return res.status(405).json({ error: { code: 'method', message: 'Send this as a POST.' } })

    try {
      const person = await whoIs(req, app)
      const q = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body
      const { text, params } = toSql(q, app)
      await app.before?.(person)
      const { rows: [row] } = await asPerson(person.id, (c) => c.query(text, params))
      return res.status(200).json({ data: row?.rows ?? [], count: row?.count ?? null })
    } catch (e) {
      if (e instanceof Refused) return res.status(e.status).json({ error: { code: e.code, message: e.message } })
      if (e instanceof SyntaxError) return res.status(400).json({ error: { code: 'bad_request', message: "That request couldn't be read." } })
      // A rule in the database said no (a duplicate, a missing field, someone
      // else's record). The app needs the code; `detail` can quote a record, so
      // it stays out of both the answer and the log.
      if (/^(22|23|42)/.test(e?.code || '')) {
        console.error('own-db: refused by the database:', e.code, e.message)
        return res.status(e.code === '42501' ? 403 : 400).json({ error: { code: e.code, message: e.message } })
      }
      console.error('own-db: failed:', e?.code || '', e?.message || e)
      return res.status(503).json({ error: { code: 'database', message: "Couldn't reach the database. Try again." } })
    }
  }
}
