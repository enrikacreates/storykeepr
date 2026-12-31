import type { Plugin } from 'vite'
interface More { routes?: Record<string, () => Promise<{ default: unknown }>>; settings?: string[] }
export function localApi(env: Record<string, string>, more?: More): Plugin
