/**
 * Copy every record into the new database. Reads the old one, never writes to it.
 * First it saves a private copy as a file, readable only by this Mac's user.
 * All or nothing: if any record fails, the new database is left as it was.
 *
 *   node scripts/own-db/copy.mjs <folder for the private copy> [--again | --late]
 *
 * --again  empties the NEW tables first. Never use it once the new version is live.
 * --late   for just after going live: adds what was saved in the old database
 *          in the last day and isn't in the new one. Changes nothing else.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { APP } from './app.mjs'
import { TABLES, full, openSource, openTarget, save } from './shared.mjs'

const folder = process.argv.slice(2).find((a) => !a.startsWith('--'))
const again = process.argv.includes('--again')
const late = process.argv.includes('--late')
if (!folder || (again && late)) {
  console.error(folder ? 'Pick --again or --late, not both.' : 'Say where the private copy goes.')
  process.exit(1)
}
const read = openSource()
const all = {}
for (const t of TABLES) all[t] = await read(t)
if (!all[APP.must].length) {
  console.error(`The old database answered with no ${APP.must}, so this stopped.`)
  process.exit(1)
}
mkdirSync(folder, { recursive: true, mode: 0o700 })
const file = join(folder, `${APP.name.toLowerCase()}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
writeFileSync(file, JSON.stringify(all), { mode: 0o600, flag: 'wx' })
console.log(`Private copy saved: ${file}`)

const madeAt = (r) => Date.parse(r.created_at ?? r.added_at ?? r.delivered_at ?? 0)
const db = await openTarget()
try {
  await db.query('begin')
  if (!late) {
    const { rows: before } = await db.query(TABLES.map((t) => `select '${t}' as t, count(*)::int as n from ${full(t)}`).join(' union all '))
    const used = before.filter((b) => b.n)
    if (used.length && !again) throw new Error(`The new database already has records (${used.map((b) => `${b.t} ${b.n}`).join(', ')}).`)
    if (used.length) for (const t of [...TABLES].reverse()) await db.query(`delete from ${full(t)}`)
  }
  let total = 0
  for (const t of TABLES) {
    const list = late ? all[t].filter((r) => madeAt(r) > Date.now() - 24 * 3600_000) : all[t]
    const n = await save(db, t, list, { skipExisting: late })
    if (!late && n !== list.length) throw new Error(`${t}: sent ${list.length}, saved ${n}`)
    total += n
    console.log(`${t}: ${n}`)
  }
  await db.query('commit')
  console.log(late ? `Added ${total} late records.` : `Copied ${total} records in ${TABLES.length} tables. Now run check.mjs.`)
} catch (e) {
  await db.query('rollback').catch(() => {})
  console.error(`Nothing was copied. ${e.message}`)
  process.exitCode = 1
} finally {
  await db.end()
}
