import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { localApi } from './server/local-api.js'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), localApi(loadEnv(mode, process.cwd(), ''), {
    // @ts-expect-error plain JavaScript, like the rest of /api
    routes: { '/api/coach': () => import('./api/coach.js') },
    settings: ['ANTHROPIC_API_KEY', 'COACH_TEAM_ID', 'COACH_MONTHLY_ASKS'],
  })],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
}))
