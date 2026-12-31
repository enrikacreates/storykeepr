import { useId, useState } from 'react'
import type { StoryDraft } from '@/hooks/useStoryDraft'
import type { HFrameworkItem } from '@/lib/types'
import { LEAD_H_ITEMS, MORE_H_ITEMS } from '@/lib/constants'
import { formatStoryDate } from '@/lib/storyDate'
import { Fold } from '@/components/shared/Fold'
import { StepCard } from './StepCard'
import { StoryDatePicker } from './StoryDatePicker'

const box = 'w-full bg-bg-white rounded-md px-4 text-label text-text-heading shadow-card focus:outline-none focus:shadow-md transition-shadow'

interface TextFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  hint?: string
  /** More than one line */
  rows?: number
  autoFocus?: boolean
}

export function TextField({ label, value, onChange, placeholder, hint, rows, autoFocus }: TextFieldProps) {
  const id = useId()
  const shared = { id, value, placeholder, autoFocus, onChange: (e: { target: { value: string } }) => onChange(e.target.value) }
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-caption font-semibold text-text-muted">{label}</label>
      {hint && <p className="text-caption text-text-muted">{hint}</p>}
      {rows ? <textarea {...shared} rows={rows} className={`${box} py-3 leading-relaxed resize-y`} /> : <input {...shared} type="text" className={`${box} min-h-12`} />}
    </div>
  )
}

export function TagsField({ draft }: { draft: StoryDraft }) {
  const id = useId()
  const [text, setText] = useState('')
  const add = () => {
    const tag = text.trim().toLowerCase()
    if (tag && !draft.tags.includes(tag)) draft.setTags([...draft.tags, tag])
    setText('')
  }
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-caption font-semibold text-text-muted">Themes and tags</label>
      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
          placeholder="Asking for help, family, courage..."
          className={`${box} min-h-12 flex-1 min-w-0`}
        />
        <button type="button" onClick={add} className="min-h-12 bg-primary-teal/10 text-primary-teal rounded-pill px-5 text-caption font-bold">Add</button>
      </div>
      {draft.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-1">
          {draft.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => draft.setTags(draft.tags.filter((t) => t !== tag))}
              className="min-h-11 text-caption font-semibold px-4 rounded-pill bg-primary-teal/10 text-primary-teal hover:bg-error/10 hover:text-error transition-colors"
            >
              {tag} &times;
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** The date in a fold that always shows what's picked. */
export function DateField({ draft }: { draft: StoryDraft }) {
  const { storyDate } = draft
  const note = !storyDate ? 'Not finished' : storyDate.date ? `${formatStoryDate(storyDate)}, ${storyDate.dateMeans === 'written' ? 'written then' : 'happened then'}` : 'No date yet'
  return (
    <Fold title="When it's from" note={note}>
      <StoryDatePicker start={storyDate ?? draft.startDate} onChange={draft.setStoryDate} />
    </Fold>
  )
}

function Cards({ items, draft }: { items: HFrameworkItem[]; draft: StoryDraft }) {
  return items.map((item) => <StepCard key={item.key} item={item} value={draft.hs[item.key]} onChange={(v) => draft.setH(item.key, v)} />)
}

/** "2 written", so nothing hides in a fold */
function written(items: HFrameworkItem[], draft: StoryDraft) {
  const n = items.filter((i) => draft.hs[i.key].trim()).length
  return n ? `${n} written` : undefined
}

export function LeadHs({ draft }: { draft: StoryDraft }) {
  return <div className="flex flex-col gap-3"><Cards items={LEAD_H_ITEMS} draft={draft} /></div>
}

export function MoreHs({ draft }: { draft: StoryDraft }) {
  return <Fold title="More H's" note={written(MORE_H_ITEMS, draft) ?? 'For when a story needs them'}><Cards items={MORE_H_ITEMS} draft={draft} /></Fold>
}

export function AllHsFold({ draft }: { draft: StoryDraft }) {
  return (
    <Fold title="Your 7H Heart Story" note={written([...LEAD_H_ITEMS, ...MORE_H_ITEMS], draft) ?? 'If you want them'}>
      <Cards items={LEAD_H_ITEMS} draft={draft} />
      <MoreHs draft={draft} />
    </Fold>
  )
}

/** Save, held back while the date is half filled in. */
export function SaveButton({ draft, label, onSave, saving }: { draft: StoryDraft; label: string; onSave: () => void; saving?: boolean }) {
  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={onSave}
        disabled={!draft.storyDate || saving}
        className="min-h-12 bg-primary-teal text-text-inverse rounded-pill px-7 text-label font-bold hover:opacity-90 transition-opacity disabled:opacity-40"
      >
        {saving ? 'Saving...' : label}
      </button>
      {!draft.storyDate && <p className="text-caption text-text-muted">Finish the date first, or pick "Not sure yet".</p>}
    </div>
  )
}
