/**
 * Talks to the app's own database through /api/db.
 *
 * Written so the rest of the app reads exactly as it did on Supabase:
 *   const { data, error } = await db.from('sparks').select('*').eq('team_id', id)
 * Only the calls this app actually makes are here. Add one when it's needed.
 *
 * The same file is used in Crushit. Keep the two in step.
 */

export interface DbError { code: string; message: string }
// The rows are typed where they're used, as before.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface DbResult { data: any; error: DbError | null; count: number | null }

type Values = object | object[]

class Query implements PromiseLike<DbResult> {
  private readonly q: Record<string, unknown> & { filters: unknown[]; order: unknown[] }
  private one: 'single' | 'maybe' | null = null
  private readonly send: (q: object) => Promise<DbResult>

  constructor(table: string, send: (q: object) => Promise<DbResult>) {
    this.q = { table, action: 'select', filters: [], order: [] }
    this.send = send
  }

  select(columns = '*', opts: { count?: 'exact'; head?: boolean } = {}) {
    this.q.select = columns
    if (opts.head) this.q.head = true
    return this
  }
  insert(values: Values) { return this.write('insert', values) }
  update(values: object) { return this.write('update', values) }
  upsert(values: Values, opts: { onConflict?: string; ignoreDuplicates?: boolean } = {}) {
    Object.assign(this.q, opts)
    return this.write('upsert', values)
  }
  delete() { this.q.action = 'delete'; return this }

  eq(column: string, value: unknown) { this.q.filters.push(['eq', column, value ?? null]); return this }
  in(column: string, values: readonly unknown[]) { this.q.filters.push(['in', column, values]); return this }
  order(column: string, opts: { ascending?: boolean } = {}) { this.q.order.push([column, opts.ascending ?? true]); return this }
  limit(n: number) { this.q.limit = n; return this }
  /** Exactly one row, or an error. */
  single() { this.one = 'single'; return this }
  /** One row, or null. */
  maybeSingle() { this.one = 'maybe'; return this }

  then<A = DbResult, B = never>(ok?: ((r: DbResult) => A | PromiseLike<A>) | null, no?: ((e: unknown) => B | PromiseLike<B>) | null) {
    return this.run().then(ok, no)
  }

  private write(action: string, values: Values) {
    this.q.action = action
    this.q.values = values
    return this
  }

  private async run(): Promise<DbResult> {
    const r = await this.send(this.q)
    if (r.error) return r
    if (this.q.head || (this.q.action !== 'select' && !this.q.select)) return { ...r, data: null }
    if (!this.one) return r
    if (r.data.length > 1 || (r.data.length === 0 && this.one === 'single')) {
      return { data: null, count: null, error: { code: 'PGRST116', message: `Expected one row, got ${r.data.length}` } }
    }
    return { ...r, data: r.data[0] ?? null }
  }
}

/** @param token the signed-in person's current access token, or null */
export function createDb(url: string, token: () => Promise<string | null>) {
  const send = async (q: object): Promise<DbResult> => {
    const failed = (code: string, message: string): DbResult => ({ data: null, count: null, error: { code, message } })
    try {
      const t = await token()
      if (!t) return failed('no_token', 'Sign in first.')
      const res = await fetch(url, {
        method: 'POST',
        cache: 'no-store',
        headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(q),
      })
      const body = await res.json().catch(() => null)
      if (res.ok && body && 'data' in body) return { data: body.data, count: body.count ?? null, error: null }
      return failed(body?.error?.code ?? `http_${res.status}`, body?.error?.message ?? `The database didn't answer (${res.status}).`)
    } catch (e) {
      return failed('network', e instanceof Error ? e.message : 'No connection.')
    }
  }
  return { from: (table: string) => new Query(table, send) }
}
