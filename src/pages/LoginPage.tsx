import { useState } from 'react'
import { useAuth } from '@/lib/auth'
import { Arrow, Book } from '@/components/shared/icons'

export function LoginPage() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setSubmitting(true)

    if (mode === 'signin') {
      const { error } = await signIn(email, password)
      if (error) setError(error.message)
    } else {
      const { error, needsConfirmation } = await signUp(email, password, fullName)
      if (error) setError(error.message)
      else if (needsConfirmation) setMessage('Check your email to confirm your account.')
    }

    setSubmitting(false)
  }

  const signingIn = mode === 'signin'
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <main className="w-full max-w-[420px]">
        <h1 className="mb-2 flex items-center justify-center gap-2.5 text-[34px] leading-none tracking-[-0.02em] text-ink"><Book />StoryKeepr</h1>
        <p className="mb-8 text-center text-[18px] font-light italic text-graphite">Collect your stories. Keep them forever.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6 rounded-sheet bg-sheet px-7 py-8 font-sans text-[13px] sm:px-10">
          <h2 className="font-serif text-[28px] leading-tight">{signingIn ? 'Sign in' : 'Create your account'}</h2>
          {!signingIn && (
            <label><span className="label">Full name</span><input type="text" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="field" /></label>
          )}
          <label><span className="label">Email</span><input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="field" /></label>
          <label><span className="label">Password</span><input type="password" autoComplete={signingIn ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="field" /></label>

          {error && <p role="alert" className="text-error">{error}</p>}
          {message && <p role="status">{message}</p>}

          <button type="submit" disabled={submitting} className="main-button">{submitting ? 'One moment' : signingIn ? 'Sign in' : 'Sign up'}<Arrow /></button>
          <button type="button" onClick={() => { setMode(signingIn ? 'signup' : 'signin'); setError(''); setMessage('') }} className="link self-start">
            {signingIn ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </form>
      </main>
    </div>
  )
}
