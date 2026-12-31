import { useState } from 'react'
import type { AllH, HFrameworkItem, StoryInput } from '@/lib/types'
import { LEAD_H_ITEMS, MORE_H_ITEMS } from '@/lib/constants'
import { writtenHs } from '@/lib/utils'
import { Dialog } from '@/components/shared/Dialog'
import { Fold } from '@/components/shared/Fold'
import { Grow } from '@/components/shared/Grow'
import { Arrow } from '@/components/shared/icons'

const COUNT = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven']

interface HPanelProps {
  draft: StoryInput
  onChange: (key: AllH, value: string) => void
  onClose: () => void
}

/** Enrika's 7H beside the story: all together, or one at a time. */
export function HPanel({ draft, onChange, onClose }: HPanelProps) {
  const [step, setStep] = useState<number | null>(null)
  const left = LEAD_H_ITEMS.filter((h) => !draft[h.key]?.trim())
  const more = writtenHs(draft, MORE_H_ITEMS)
  const card = (item: HFrameworkItem, focus = false) => (
    <HCard key={item.key} item={item} value={draft[item.key] ?? ''} onChange={(v) => onChange(item.key, v)} focus={focus} />
  )

  const note =
    left.length === 7 ? "Start with any of them. Skip what you don't need."
    : left.length === 0 ? 'All seven written.'
    : `${COUNT[7 - left.length]} written.${left.every((h) => h.optional) ? ` The ${left.length === 1 ? 'one' : 'two'} left ${left.length === 1 ? 'is' : 'are'} optional.` : ''}`

  return (
    <Dialog side title="Your 7H Heart Story" onClose={onClose}>
      <div className="-mt-3 flex flex-col items-start gap-1">
        <p className="font-serif text-[18px] font-light italic leading-relaxed text-graphite">
          {step === null ? note : `${step + 1} of 7`}
        </p>
        <button type="button" className="link" onClick={() => setStep(step === null ? 0 : null)}>
          {step === null ? 'Go one at a time' : 'See all seven'}
        </button>
      </div>
      {step === null ? (
        <>
          {LEAD_H_ITEMS.map((h) => card(h))}
          <Fold title="More H's" note={more ? `${more} written` : 'Six more, for when a story needs them'}>
            <div className="flex flex-col gap-6">{MORE_H_ITEMS.map((h) => card(h))}</div>
          </Fold>
        </>
      ) : (
        <>
          {card(LEAD_H_ITEMS[step], true)}
          <div className="flex items-center justify-between">
            <button type="button" className={`link ${step ? '' : 'invisible'}`} onClick={() => setStep(step - 1)}>Back</button>
            <button type="button" className="main-button" onClick={() => (step < 6 ? setStep(step + 1) : onClose())}>
              {step === 6 ? 'Done' : draft[LEAD_H_ITEMS[step].key]?.trim() ? 'Next' : 'Skip for now'}<Arrow />
            </button>
          </div>
        </>
      )}
    </Dialog>
  )
}

function HCard({ item, value, onChange, focus }: { item: HFrameworkItem; value: string; onChange: (value: string) => void; focus: boolean }) {
  return (
    <section className="relative flex flex-col gap-3 overflow-hidden rounded-card border border-rule bg-paper px-5 pb-5 pt-4">
      <span aria-hidden="true" className={`absolute -inset-x-px -top-px h-[3px] ${item.line}`} />
      <div>
        <h3 className="font-serif text-[22px] leading-snug">{item.label}</h3>
        <p className="text-graphite">{item.prompt}</p>
      </div>
      <Grow
        aria-label={`${item.label}. ${item.prompt}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={item.optional ? 'Optional' : undefined}
        autoFocus={focus}
        className="field resize-none overflow-hidden leading-relaxed"
      />
    </section>
  )
}
