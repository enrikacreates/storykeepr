import { useEffect, useRef, type ReactNode } from 'react'
import { Close } from './icons'

interface DialogProps {
  title: string
  onClose: () => void
  /** A small one in the middle for a question, or a page along the right side */
  side?: boolean
  children: ReactNode
}

/** The browser's own dialog: it keeps the keyboard inside, closes on Escape, and gives focus back after. */
export function Dialog({ title, onClose, side, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = ref.current!
    if (!el.open) el.showModal()
    // Nothing inside can take the keyboard until it's open, so a field that wants it says so
    el.querySelector<HTMLElement>('[data-first]')?.focus()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
      el.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => { if (e.target === ref.current) onClose() }}
      className={`fixed bg-sheet font-sans text-[13px] text-ink backdrop:bg-ink/20 ${
        side
          ? 'inset-y-0 left-auto right-0 m-0 h-full max-h-none w-full max-w-none overflow-y-auto rounded-t-sheet sm:max-w-[440px] sm:rounded-l-sheet sm:rounded-tr-none'
          : 'inset-0 m-auto w-[calc(100%-2rem)] max-w-[400px] rounded-sheet'
      }`}
    >
      {/* Its own box, so a press on the padding isn't a press outside */}
      <div className={`flex flex-col gap-6 px-6 pt-6 ${side ? 'min-h-full pb-10' : 'pb-6'}`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-[28px] leading-tight">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-3 flex h-11 w-11 shrink-0 items-center justify-center text-graphite hover:text-ink">
            <Close />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
