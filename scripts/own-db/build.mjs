/** Build the empty tables in the new database. Safe to run again: it never removes a table or a record. */
import { readFileSync } from 'node:fs'
import { APP } from './app.mjs'
import { openTarget } from './shared.mjs'

const root = new URL('../../', import.meta.url)
const db = await openTarget()
db.on('notice', () => {}) // "already exists, skipping"
try {
  await db.query('begin')
  for (const f of APP.sql) await db.query(readFileSync(new URL(f, root), 'utf8'))
  for (const [ext, f] of Object.entries(APP.extras ?? {})) {
    const { rowCount } = await db.query('select 1 from pg_available_extensions where name = $1', [ext])
    if (rowCount) await db.query(readFileSync(new URL(f, root), 'utf8'))
    else console.log(`Skipped ${f}: this database has no ${ext}.`)
  }
  await db.query('commit')
  console.log(`${APP.name}'s tables are built.`)
} catch (e) {
  await db.query('rollback').catch(() => {})
  console.error(`Nothing was built. ${e.message}`)
  process.exitCode = 1
} finally {
  await db.end()
}
