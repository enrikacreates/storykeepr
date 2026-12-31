import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router'
import './style.css'
import { Screens } from '../src/App'
import { others, restore, rows } from './supabase'

interface Hot {
  snapshot: (take: () => unknown) => void
  ready?: (start: (data?: Saved) => void) => void
  data?: Saved
}
interface Saved { rows?: typeof rows; others?: typeof others; path?: string }
const hot = (window as { claude?: { hot?: Hot } }).claude?.hot

// eslint-disable-next-line react-refresh/only-export-components
function Remember() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    // A newer version of this page reloads it. This brings the stories back.
    hot?.snapshot(() => ({ rows, others, path: pathname + search }))
    window.scrollTo(0, 0)
  }, [pathname, search])
  return null
}

function start(saved?: Saved) {
  if (saved?.rows) restore(saved.rows, saved.others)
  const page = (
    <>
      <Remember />
      <p className="bg-mist px-5 py-2.5 text-center font-sans text-[13px]">Test version with made-up stories. What you change here goes away when you close it.</p>
      <Screens />
    </>
  )
  const router = createMemoryRouter([{ path: '*', element: page }], { initialEntries: [saved?.path ?? '/'] })
  createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>)
}
if (hot?.ready) hot.ready(start)
else start(hot?.data)
