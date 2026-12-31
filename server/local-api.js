/**
 * Runs /api/db while you work on localhost. On Vercel this isn't used: files in
 * /api become the server by themselves.
 */

/** Gives a plain Node request the few extras Vercel adds (body, status, json). */
export async function answer(handler, req, res) {
  let body = ''
  for await (const chunk of req) body += chunk
  req.body = body
  res.status = (n) => { res.statusCode = n; return res }
  res.json = (v) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(v)); return res }
  await handler(req, res)
}

/** @param {Record<string, string>} env values from .env.local, which Vite keeps to itself otherwise */
export function localApi(env) {
  return {
    name: 'local-api',
    apply: 'serve',
    configureServer(server) {
      for (const k of ['DATABASE_URL', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY']) process.env[k] ??= env[k]
      server.middlewares.use('/api/db', async (req, res, next) => {
        try {
          const { default: handler } = await import('../api/db.js')
          await answer(handler, req, res)
        } catch (e) {
          next(e)
        }
      })
    },
  }
}
