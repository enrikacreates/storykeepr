import { Link } from 'react-router'

export function NotFound() {
  return (
    <div className="text-center py-16">
      <p className="text-body text-text-muted">That story isn't here.</p>
      <Link to="/" className="inline-flex items-center min-h-11 text-caption font-semibold text-primary-teal">Back to your stories</Link>
    </div>
  )
}
