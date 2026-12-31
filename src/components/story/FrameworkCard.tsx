import type { ReactNode } from 'react'
import { CHECKED, type Framework } from '@/lib/frameworks'
import { Pick } from '@/components/shared/Pick'
import { Check } from '@/components/shared/icons'

interface FrameworkCardProps {
  frameworks: Framework[]
  framework: Framework
  answers: Record<string, string>
  onPick: (id: string) => void
  onAnswer: (key: string, value: string) => void
  /** Open the writing panel, at one part or at all of them */
  onOpen: (part?: string) => void
  /** How many More H's are written */
  more: number
  children?: ReactNode
}

/** The framework picked for this story, in view the whole time it's being written. */
export function FrameworkCard({ frameworks, framework, answers, onPick, onAnswer, onOpen, more, children }: FrameworkCardProps) {
  const tips = framework.kind === 'tips'
  const done = framework.parts.filter((p) => answers[p.key]?.trim()).length
  return (
    <section aria-label="Framework" className="flex flex-col rounded-card bg-mist px-5 pb-5 pt-4 text-ink">
      <span aria-hidden="true" className="label text-ink">Framework</span>
      <Pick
        label="Framework"
        value={framework.id}
        options={frameworks.map((f) => ({ key: f.id, label: f.name }))}
        onChange={onPick}
        className="flex min-h-11 items-center justify-between gap-3 border-b border-ink font-serif text-[22px] leading-tight text-title"
      />
      <ul className="my-2 flex flex-col">
        {framework.parts.map((p) => {
          const has = !!answers[p.key]?.trim()
          const inside = (
            <>
              <span aria-hidden="true" className={`mt-px flex h-[18px] w-[18px] shrink-0 items-center justify-center border ${tips ? 'rounded-[5px]' : 'rounded-full'} ${has ? 'border-title bg-title text-white' : 'border-graphite'}`}>{has && <Check />}</span>
              <span className="min-w-0">
                <span className="block break-words text-[14px] leading-snug">{p.name}</span>
                <span className="block break-words text-[12px] leading-snug text-graphite">{p.ask}</span>
              </span>
            </>
          )
          const look = 'flex w-full items-start gap-3 py-2 text-left'
          return (
            <li key={p.key}>
              {tips
                ? <button type="button" role="checkbox" aria-checked={has} onClick={() => onAnswer(p.key, has ? '' : CHECKED)} className={look}>{inside}</button>
                : <button type="button" onClick={() => onOpen(p.key)} className={look}>{inside}<span className="sr-only">{has ? 'Written' : 'Not written yet'}</span></button>}
            </li>
          )
        })}
      </ul>
      <div className="flex min-h-9 items-center justify-between gap-3">
        {!tips && <button type="button" onClick={() => onOpen()} className="link">Write it all out</button>}
        <span className="text-[12px] text-graphite">{done} of {framework.parts.length}{more > 0 && ` + ${more} more`}{tips && ' checked'}</span>
      </div>
      {framework.credit && <p className="font-serif text-[13px] italic leading-snug text-graphite">{framework.credit}</p>}
      {children}
    </section>
  )
}
