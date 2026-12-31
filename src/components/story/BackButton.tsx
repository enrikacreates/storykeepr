import { ArrowLeft } from 'lucide-react'

export function BackButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="min-h-11 flex items-center gap-1.5 text-caption font-semibold text-text-muted hover:text-text-heading transition-colors self-start disabled:opacity-30"
    >
      <ArrowLeft size={16} /> {label}
    </button>
  )
}
