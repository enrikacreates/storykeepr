interface TagPillProps {
  tag: string
  active?: boolean
  onClick?: () => void
}

export function TagPill({ tag, active, onClick }: TagPillProps) {
  const look = `text-caption font-semibold px-3 rounded-pill transition-colors ${
    active ? 'bg-primary-teal text-text-inverse' : 'bg-primary-teal/10 text-primary-teal'
  }`
  if (!onClick) return <span className={`${look} py-1`}>{tag}</span>
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={`${look} min-h-11`}>
      {tag}
    </button>
  )
}
