import { useState } from 'react'
import { partLine, type Framework } from '@/lib/frameworks'
import type { CoachReply } from '@/hooks/useCoach'
import { formatMoment } from '@/lib/utils'
import { Dialog } from '@/components/shared/Dialog'
import { Fold } from '@/components/shared/Fold'
import { Grow } from '@/components/shared/Grow'
import { Arrow } from '@/components/shared/icons'

interface CoachPanelProps {
  frameworks: Framework[]
  framework: Framework
  replies: CoachReply[]
  onAsk: (asked: string) => Promise<void>
  /** Go and write under one part of the framework that's picked now */
  onWrite: (part: string) => void
  onClose: () => void
}

/** Lorna reads this story with the framework picked for it, and asks. The writing stays with the teller. */
export function CoachPanel({ frameworks, framework, replies, onAsk, onWrite, onClose }: CoachPanelProps) {
  const [asked, setAsked] = useState('')
  const [waiting, setWaiting] = useState(false)
  const [problem, setProblem] = useState('')
  const [latest, ...before] = replies

  const ask = async () => {
    if (waiting) return
    setProblem('')
    setWaiting(true)
    try {
      await onAsk(asked)
      setAsked('')
    } catch (e) {
      setProblem((e as Error).message)
    } finally {
      setWaiting(false)
    }
  }
  const show = (r: CoachReply) => <Reply key={r.id} said={r} framework={frameworks.find((f) => f.id === r.framework)} onWrite={r.framework === framework.id && framework.kind === 'steps' ? onWrite : undefined} />

  return (
    <Dialog side title="Lorna, your story coach" onClose={onClose}>
      <p className="-mt-3 font-serif text-[18px] font-light italic leading-relaxed text-graphite">
        Lorna reads this story with {framework.name} and asks you questions. The writing stays yours.
      </p>
      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); ask() }}>
        <label className="flex flex-col">
          <span className="label">What do you want help with?</span>
          <Grow value={asked} onChange={(e) => setAsked(e.target.value)} maxLength={1000} placeholder="Leave it empty and Lorna picks" className="field resize-none overflow-hidden leading-relaxed" />
        </label>
        {/* Not disabled while waiting: that would drop the keyboard out of the panel */}
        <button type="submit" aria-disabled={waiting} className={`main-button ${waiting ? 'cursor-default' : ''}`}>{waiting ? 'Lorna is reading' : 'Ask about this story'}{!waiting && <Arrow />}</button>
        <p role="alert" className="text-error empty:hidden">{problem}</p>
      </form>
      <div aria-live="polite">{latest && show(latest)}</div>
      {before.length > 0 && <Fold title="Before" note={before.length === 1 ? 'One time' : `${before.length} times`}><div className="flex flex-col gap-10">{before.map(show)}</div></Fold>}
    </Dialog>
  )
}

function Reply({ said, framework, onWrite }: { said: CoachReply; framework?: Framework; onWrite?: (part: string) => void }) {
  return (
    <article className="flex flex-col gap-4">
      <p className="meta">{framework?.name ?? 'A framework you took out'} · {formatMoment(said.created_at)}</p>
      {said.asked && <p className="break-words font-serif text-[16px] italic text-graphite">You asked: {said.asked}</p>}
      <p className="break-words font-serif text-[19px] leading-relaxed">{said.reply.working}</p>
      {said.reply.questions.map(({ part, question }, i) => {
        const at = framework?.parts.findIndex((p) => p.key === part) ?? -1
        return (
          <section key={i} className="relative flex flex-col items-start gap-1 overflow-hidden rounded-card border border-rule bg-paper px-5 pb-3 pt-4">
            <span aria-hidden="true" className={`absolute -inset-x-px -top-px h-[3px] ${partLine(Math.max(at, 0))}`} />
            {at >= 0 && <h3 className="label">{framework!.parts[at].name}</h3>}
            <p className="break-words font-serif text-[19px] leading-snug">{question}</p>
            {onWrite && at >= 0 ? <button type="button" className="link" onClick={() => onWrite(part)}>Answer it</button> : <span className="h-2" />}
          </section>
        )
      })}
    </article>
  )
}
