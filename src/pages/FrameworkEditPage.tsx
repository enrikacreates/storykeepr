import { useEffect, useRef, useState } from 'react'
import { useBlocker, useNavigate, useParams, useSearchParams } from 'react-router'
import { useFrameworks } from '@/hooks/useFrameworks'
import type { Framework, FrameworkKind, FrameworkPart } from '@/lib/frameworks'
import { SiteNav } from '@/components/layout/SiteNav'
import { Dialog } from '@/components/shared/Dialog'
import { Grow } from '@/components/shared/Grow'
import { Arrow, Close, Plus } from '@/components/shared/icons'
import { Loading } from '@/components/shared/Loading'
import { usePage } from '@/hooks/usePage'
import { NotFound } from '@/components/shared/NotFound'
import { Toggle } from '@/components/shared/Toggle'

const KINDS: { key: FrameworkKind; label: string }[] = [
  { key: 'steps', label: 'Steps to write about' },
  { key: 'tips', label: 'Tips to check off' },
]
const MOST = 20
const blank = (): FrameworkPart => ({ key: crypto.randomUUID().slice(0, 8), name: '', ask: '' })

export function NewFrameworkPage() {
  const [params] = useSearchParams()
  const from = params.get('from')
  const { frameworks, loading } = useFrameworks()
  if (from && loading) return <Loading />
  const copied = frameworks.find((f) => f.id === from)
  return <Form key={from} start={copied && { ...copied, name: `My ${copied.name.replace(/^(The|My) /, "")}`, credit: copied.credit && `Based on ${copied.name}. ${copied.credit}` }} />
}

export function EditFrameworkPage() {
  const { id } = useParams<{ id: string }>()
  const { frameworks, loading } = useFrameworks()
  const framework = frameworks.find((f) => f.id === id && f.own)
  if (!framework && loading) return <Loading />
  if (!framework) return <NotFound what="framework" to="/frameworks" back="Back to frameworks" />
  return <Form key={id} id={id} start={framework} />
}

function Form({ id, start }: { id?: string; start?: Framework }) {
  const navigate = useNavigate()
  const { saveFramework } = useFrameworks()
  usePage(id ? 'Change this framework' : 'Add a framework')
  const [form, setForm] = useState(() => ({
    name: start?.name ?? '',
    credit: start?.credit ?? '',
    about: start?.about ?? '',
    kind: start?.kind ?? ('steps' as FrameworkKind),
    parts: start?.parts ?? [blank(), blank(), blank()],
  }))
  const [first] = useState(form)
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState('')
  const set = (next: Partial<typeof form>) => setForm((before) => ({ ...before, ...next }))
  const setPart = (key: string, next: Partial<FrameworkPart>) => set({ parts: form.parts.map((p) => (p.key === key ? { ...p, ...next } : p)) })
  // A part added with the button takes the keyboard to its name
  const [added, setAdded] = useState('')
  const adding = useRef<HTMLButtonElement>(null)

  const unsaved = JSON.stringify(form) !== JSON.stringify(first)
  const leaving = useRef(false)
  const blocker = useBlocker(({ currentLocation, nextLocation }) => unsaved && !leaving.current && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (!unsaved) return
    const ask = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', ask)
    return () => window.removeEventListener('beforeunload', ask)
  }, [unsaved])

  const save = async () => {
    const parts = form.parts.map((p) => ({ ...p, name: p.name.trim(), ask: p.ask.trim() })).filter((p) => p.name || p.ask)
    if (!form.name.trim()) return setProblem('Give it a name first.')
    if (!parts.length) return setProblem(`Add at least one ${form.kind === 'tips' ? 'tip' : 'step'} first.`)
    if (parts.some((p) => !p.name)) return setProblem(`One ${form.kind === 'tips' ? 'tip' : 'step'} still needs a name.`)
    setProblem('')
    setSaving(true)
    try {
      const kept = await saveFramework({ ...form, name: form.name.trim(), credit: form.credit.trim(), about: form.about.trim(), parts }, id)
      leaving.current = true
      navigate(`/frameworks/${kept}`, { replace: true })
    } catch (e) {
      console.error('Saving the framework failed:', e)
      setProblem("That didn't save. Your words are still here, so try again.")
      setSaving(false)
    }
  }

  const word = form.kind === 'tips' ? 'Tip' : 'Step'
  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-4 pb-16 pt-6 sm:px-10 sm:pt-10 lg:px-[120px]">
      <SiteNav />
      <main className="mx-auto w-full max-w-[760px]">
        <form noValidate onSubmit={(e) => { e.preventDefault(); save() }} className="flex flex-col gap-8 rounded-sheet bg-sheet px-5 pb-10 pt-10 sm:px-12">
          <h1 className="sr-only">{id ? 'Change this framework' : 'Add a framework'}</h1>
          <Grow aria-label="Name" placeholder="Name your framework" maxLength={80} autoFocus={!start} value={form.name} onChange={(e) => set({ name: e.target.value.replace(/\n/g, ' ') })} className="page-field text-[36px] leading-[1.05] tracking-[-0.025em] text-title sm:text-[48px]" />
          <Grow aria-label="What it's for" placeholder="In a line or two, what is it good for?" maxLength={600} value={form.about} onChange={(e) => set({ about: e.target.value })} className="page-field text-[20px] font-light italic leading-[1.45] text-graphite" />
          <label className="font-sans">
            <span className="label">Who it's from</span>
            <input value={form.credit} maxLength={200} placeholder="You, a teacher, a book" onChange={(e) => set({ credit: e.target.value })} className="field" />
          </label>
          <div className="flex flex-col gap-2">
            <span aria-hidden="true" className="label">It's made of</span>
            <Toggle label="It's made of" choices={KINDS} value={form.kind} onChange={(kind) => set({ kind })} />
          </div>
          <ol className="flex flex-col gap-4 font-sans">
            {form.parts.map((p, i) => (
              <li key={p.key} className="relative rounded-card border border-rule bg-paper px-5 pb-5 pt-4">
                <input aria-label={`${word} ${i + 1}, name`} placeholder={`${word} ${i + 1}`} maxLength={120} autoFocus={added === p.key} value={p.name} onChange={(e) => setPart(p.key, { name: e.target.value })} className="field pr-10 font-serif text-[22px]" />
                <Grow aria-label={`${word} ${i + 1}, the question to ask`} placeholder="The question it asks" maxLength={400} value={p.ask} onChange={(e) => setPart(p.key, { ask: e.target.value })} className="field resize-none overflow-hidden leading-relaxed" />
                {form.parts.length > 1 && (
                  <button type="button" aria-label={`Take out ${p.name || `${word.toLowerCase()} ${i + 1}`}`} onClick={() => { set({ parts: form.parts.filter((x) => x.key !== p.key) }); adding.current?.focus() }} className="absolute right-1.5 top-2 flex h-11 w-11 items-center justify-center text-graphite hover:text-ink"><Close size={13} /></button>
                )}
              </li>
            ))}
          </ol>
          <button ref={adding} type="button" aria-disabled={form.parts.length >= MOST} onClick={() => { if (form.parts.length >= MOST) return; const part = blank(); setAdded(part.key); set({ parts: [...form.parts, part] }) }} className="flex min-h-11 items-center gap-2.5 self-start rounded-full border border-button px-5 font-sans text-[13px]">
            <Plus />{form.parts.length >= MOST ? `${MOST} is the most it holds` : `Add a ${word.toLowerCase()}`}
          </button>
          <button type="submit" disabled={saving} className="main-button">{saving ? 'Saving' : <>Save this framework<Arrow /></>}</button>
          <p role="alert" className="font-sans text-[14px] text-error empty:hidden">{problem}</p>
        </form>
      </main>
      {blocker.state === 'blocked' && (
        <Dialog title="Leave without saving?" onClose={() => blocker.reset()}>
          <p className="text-[15px]">There's something in this framework you haven't saved yet.</p>
          <div className="flex flex-wrap items-center justify-end gap-5">
            <button type="button" className="link" onClick={() => blocker.proceed()}>Leave without saving</button>
            <button type="button" className="main-button" onClick={() => blocker.reset()}>Keep writing</button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
