/**
 * The test page: the real screens, on made-up stories kept in the page.
 *   npm run demo   builds demo/dist/index.html, one file to open anywhere
 * It never reaches a database, a sign-in or a recording. None of this is in the
 * live app.
 */
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

const at = (p: string) => path.resolve(import.meta.dirname, p)
const STAND_INS: Record<string, string> = {
  [at('../src/lib/supabase.ts')]: at('./supabase.ts'),
  [at('../src/components/audio/RecordButton.tsx')]: at('./RecordButton.tsx'),
}

const standIns: Plugin = {
  name: 'stand-ins',
  enforce: 'pre',
  async resolveId(source, importer) {
    const found = await this.resolve(source, importer, { skipSelf: true })
    return found && STAND_INS[found.id]
  },
}

const oneFile: Plugin = {
  name: 'one-file',
  enforce: 'post',
  generateBundle(_, bundle) {
    const page = Object.values(bundle).find((f) => f.fileName.endsWith('.html'))
    if (page?.type !== 'asset') return
    let html = String(page.source)
    for (const f of Object.values(bundle)) {
      if (f === page) continue
      const tag = new RegExp(`<(script|link)[^>]*${f.fileName.split('/').pop()!.replace(/\./g, '\\.')}[^>]*>(</script>)?`)
      const css = f.type === 'asset'
      const body = css ? `<style>${f.source}</style>` : ''
      if (css) html = html.replace(tag, () => body)
      else html = html.replace(tag, '').replace('</body>', () => `<script type="module">${f.code.replace(/<\/script/g, '<\\/script')}</script>\n  </body>`)
      delete bundle[f.fileName]
    }
    page.source = html
  },
}

export default defineConfig({
  root: import.meta.dirname,
  publicDir: false,
  plugins: [standIns, react(), tailwindcss(), oneFile],
  resolve: { alias: { '@': at('../src') } },
  build: { outDir: at('./dist'), emptyOutDir: true, modulePreload: false },
})
