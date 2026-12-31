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

/**
 * @param {Record<string, string>} env values from .env.local, which Vite keeps to itself otherwise
 * @param {{ routes?: Record<string, () => Promise<{ default: Function }>>, settings?: string[] }} [more] an app's other /api files, and the settings they read
 */
export function localApi(env, { routes = {}, settings = [] } = {}) {
  return {
    name: 'local-api',
    apply: 'serve',
    configureServer(server) {
      for (const k of ['DATABASE_URL', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY', ...settings]) if (env[k]) process.env[k] ??= env[k]
      for (const [path, open] of Object.entries({ '/api/db': () => import('../api/db.js'), ...routes })) server.middlewares.use(path, async (req, res, next) => {
        try {
          const { default: handler } = await open()
          await answer(handler, req, res)
        } catch (e) {
          next(e)
        }
      })
    },
  }
}
