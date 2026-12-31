import { Link } from 'react-router'

export function NotFound({ what = 'story', to = '/', back = 'Back to your stories' }: { what?: string; to?: string; back?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-5 py-24 text-center">
      <p className="text-[22px] text-title">That {what} isn't here.</p>
      <Link to={to} className="link">{back}</Link>
    </div>
  )
}
