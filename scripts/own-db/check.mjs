/** Compare every record in both databases, field by field. Only reads. */
import { TABLES, differences, full, openSource, openTarget } from './shared.mjs'

const read = openSource()
const db = await openTarget()
const problems = []
let total = 0
try {
  for (const t of TABLES) {
    const old = await read(t)
    const { rows } = await db.query(`select to_jsonb(x) as r from ${full(t)} x`)
    const found = differences(t, old, rows.map(({ r }) => r))
    problems.push(...found)
    total += old.length
    console.log(`${found.length ? 'NO ' : 'ok '} ${t}: ${old.length}`)
  }
  console.log(problems.length ? `\n${problems.length} problems:\n${problems.join('\n')}` : `\nEvery record matches: ${total} in ${TABLES.length} tables.`)
  if (problems.length) process.exitCode = 1
} finally {
  await db.end()
}
