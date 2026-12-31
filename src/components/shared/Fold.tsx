import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

interface FoldProps {
  title: string
  /** Said beside the title, so what's inside is never a surprise */
  note?: string
  children: ReactNode
  startOpen?: boolean
}

export function Fold({ title, note, children, startOpen = false }: FoldProps) {
  const [open, setOpen] = useState(startOpen)
  return (
    <section>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="w-full min-h-12 flex items-center justify-between gap-3 text-left rounded-md"
      >
        <span className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-display text-body font-medium text-text-heading">{title}</span>
          {note && <span className="text-caption text-text-muted">{note}</span>}
        </span>
        <ChevronDown size={20} className={`shrink-0 text-text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {/* Hidden, not removed: a half-finished answer is still there on opening it again. */}
      <div hidden={!open} className="pt-3 flex flex-col gap-3">{children}</div>
    </section>
  )
}
