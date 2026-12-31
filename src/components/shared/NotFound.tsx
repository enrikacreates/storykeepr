import { Link } from 'react-router'

export function NotFound() {
  return (
    <div className="flex flex-col items-center gap-2 px-5 py-24 text-center">
      <p className="text-[22px] text-title">That story isn't here.</p>
      <Link to="/" className="link">Back to your stories</Link>
    </div>
  )
}
