import { BookOpen } from 'lucide-react'
import { useNavigate } from 'react-router'

export function EmptyState() {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-surface-mint flex items-center justify-center mb-4">
        <BookOpen size={28} className="text-primary-teal" />
      </div>
      <h2 className="font-display text-h2 font-medium text-text-heading mb-2">No stories yet</h2>
      <p className="text-body text-text-muted mb-6 max-w-xs">
        This is where they'll live, by the day they're from.
      </p>
      <button
        onClick={() => navigate('/new')}
        className="bg-primary-teal text-text-inverse rounded-pill px-7 min-h-12 text-label font-bold hover:opacity-90 transition-opacity"
      >
        Tell your first story
      </button>
    </div>
  )
}
