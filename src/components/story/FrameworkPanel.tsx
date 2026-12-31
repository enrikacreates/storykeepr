import { useState } from 'react'
import type { AllH, StoryInput } from '@/lib/types'
import { MORE_H_ITEMS } from '@/lib/constants'
import { partLine, SEVEN_H, type Framework, type FrameworkPart } from '@/lib/frameworks'
import { writtenHs } from '@/lib/utils'
import { Dialog } from '@/components/shared/Dialog'
import { Fold } from '@/components/shared/Fold'
import { Grow } from '@/components/shared/Grow'
import { Arrow } from '@/components/shared/icons'

const COUNT = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve']
const say = (n: number) => COUNT[n] ?? String(n)

interface FrameworkPanelProps {
  framework: Framework
  answers: Record<string, string>
  /** Open on this part, one at a time */
  start: string | null
  draft: StoryInput
  onAnswer: (key: string, value: string) => void
  onMoreH: (key: AllH, value: string) => void
  onClose: () => void
}

/** Writing through a framework beside the story: every part together, or one at a time. */
export function FrameworkPanel({ framework, answers, start, draft, onAnswer, onMoreH, onClose }: FrameworkPanelProps) {
  const { parts } = framework
  const at = parts.findIndex((p) => p.key === start)
  const [step, setStep] = useState<number | null>(at < 0 ? null : at)
  const written = (p: FrameworkPart) => !!answers[p.key]?.trim()
  const left = parts.filter((p) => !written(p))
  const more = writtenHs(draft, MORE_H_ITEMS)
  const last = parts.length - 1

  const note =
    left.length === parts.length ? "Start with any of them. Skip what you don't need."
    : left.length === 0 ? `All ${say(parts.length).toLowerCase()} written.`
    : `${say(parts.length - left.length)} written.${left.every((p) => p.optional) ? ` The ${left.length === 1 ? 'one' : say(left.length).toLowerCase()} left ${left.length === 1 ? 'is' : 'are'} optional.` : ''}`

  const card = (p: FrameworkPart, i: number, focus = false) => (
    <PartCard key={p.key} part={p} line={partLine(i)} value={answers[p.key] ?? ''} onChange={(v) => onAnswer(p.key, v)} focus={focus} />
  )

  return (
    <Dialog side title={framework.name} onClose={onClose}>
      <div className="-mt-3 flex flex-col items-start gap-1">
        <p className="font-serif text-[18px] font-light italic leading-relaxed text-graphite">
          {step === null ? note : `${step + 1} of ${parts.length}`}
        </p>
        <button type="button" className="link" onClick={() => setStep(step === null ? 0 : null)}>
          {step === null ? 'Go one at a time' : `See all ${say(parts.length).toLowerCase()}`}
        </button>
      </div>
      {step === null ? (
        <>
          {parts.map((p, i) => card(p, i))}
          {framework.id === SEVEN_H && (
            <Fold title="More H's" note={more ? `${more} written` : 'Six more, for when a story needs them'}>
              <div className="flex flex-col gap-6">
                {MORE_H_ITEMS.map((h) => (
                  <PartCard key={h.key} part={{ key: h.key, name: h.label, ask: h.prompt }} line={h.line} value={draft[h.key] ?? ''} onChange={(v) => onMoreH(h.key, v)} />
                ))}
              </div>
            </Fold>
          )}
        </>
      ) : (
        <>
          {card(parts[step], step, true)}
          <div className="flex items-center justify-between">
            <button type="button" className={`link ${step ? '' : 'invisible'}`} onClick={() => setStep(step - 1)}>Back</button>
            <button type="button" className="main-button" onClick={() => (step < last ? setStep(step + 1) : onClose())}>
              {step === last ? 'Done' : written(parts[step]) ? 'Next' : 'Skip for now'}<Arrow />
            </button>
          </div>
        </>
      )}
    </Dialog>
  )
}

function PartCard({ part, line, value, onChange, focus }: { part: FrameworkPart; line: string; value: string; onChange: (value: string) => void; focus?: boolean }) {
  return (
    <section className="relative flex flex-col gap-3 overflow-hidden rounded-card border border-rule bg-paper px-5 pb-5 pt-4">
      <span aria-hidden="true" className={`absolute -inset-x-px -top-px h-[3px] ${line}`} />
      <div>
        <h3 className="break-words font-serif text-[22px] leading-snug">{part.name}</h3>
        <p className="break-words text-graphite">{part.ask}</p>
      </div>
      <Grow
        aria-label={`${part.name}. ${part.ask}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={part.optional ? 'Optional' : undefined}
        autoFocus={focus}
        data-first={focus || undefined}
        className="field resize-none overflow-hidden leading-relaxed"
      />
    </section>
  )
}
