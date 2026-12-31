import { useState, type ReactNode } from 'react'
import { Chevron } from './icons'

interface FoldProps {
  title: string
  /** Said with the title, so what's inside is never a surprise */
  note: string | number
  /** Its own card, or a line at the end of a list */
  card?: boolean
  children: ReactNode
}

export function Fold({ title, note, card, children }: FoldProps) {
  const [open, setOpen] = useState(false)
  return (
    <section className="flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`flex min-h-16 w-full items-center justify-between gap-4 text-left ${card ? 'rounded-card bg-sheet px-5 sm:px-9' : 'border-t border-rule pt-4'}`}
      >
        <span className={card ? 'flex items-baseline gap-3' : 'flex flex-col'}>
          <span className={`font-serif text-title ${card ? 'text-[26px] leading-none tracking-[-0.01em]' : 'text-[22px]'}`}>{title}</span>
          <span className={card ? 'meta' : 'text-graphite'}>{note}</span>
        </span>
        <Chevron up={open} />
      </button>
      {/* Hidden, not removed: a half-finished answer is still there on opening it again. */}
      <div hidden={!open} className={card ? 'pt-5' : 'pt-5 pb-2'}>{children}</div>
    </section>
  )
}
