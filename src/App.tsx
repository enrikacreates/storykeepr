import { createBrowserRouter, Navigate, Route, RouterProvider, Routes } from 'react-router'
import { AuthProvider, useAuth } from '@/lib/auth'
import { AuthGuard } from '@/components/layout/AuthGuard'
import { LoginPage } from '@/pages/LoginPage'
import { LibraryPage } from '@/pages/LibraryPage'
import { NewStoryPage, StoryPage } from '@/pages/StoryPage'
import { StoryDatePage } from '@/pages/StoryDatePage'
import { EditFrameworkPage, NewFrameworkPage } from '@/pages/FrameworkEditPage'
import { FrameworkPage } from '@/pages/FrameworkPage'
import { FrameworksPage } from '@/pages/FrameworksPage'

function LoginRoute() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) return <Navigate to="/" replace />
  return <LoginPage />
}

/** Every screen. Apart from the router, so the test page can use its own. */
export function Screens() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        <Route element={<AuthGuard />}>
          <Route path="/" element={<LibraryPage />} />
          <Route path="/new" element={<NewStoryPage />} />
          <Route path="/story/:id" element={<StoryPage />} />
          <Route path="/story/:id/edit" element={<Navigate to=".." relative="path" replace />} />
          <Route path="/story/:id/date" element={<StoryDatePage />} />
          <Route path="/frameworks" element={<FrameworksPage />} />
          <Route path="/frameworks/new" element={<NewFrameworkPage />} />
          <Route path="/frameworks/:id" element={<FrameworkPage />} />
          <Route path="/frameworks/:id/edit" element={<EditFrameworkPage />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}

// This kind of router can hold someone on a page with unsaved words. The routes stay in Screens.
const router = createBrowserRouter([{ path: '*', element: <Screens /> }])

export default function App() {
  return <RouterProvider router={router} />
}
