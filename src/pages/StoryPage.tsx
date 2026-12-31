import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useBlocker, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import type { Story, StoryInput, StoryStatus } from '@/lib/types'
import { useAuth } from '@/lib/auth'
import { useStories, useStory } from '@/hooks/useStories'
import { useCoach } from '@/hooks/useCoach'
import { useFrameworks } from '@/hooks/useFrameworks'
import { answerPart, answersFor, useStoryDraft } from '@/hooks/useStoryDraft'
import { useAudioRecorder } from '@/hooks/useAudioRecorder'
import { MORE_H_ITEMS } from '@/lib/constants'
import { SEVEN_H } from '@/lib/frameworks'
import { DATE_MEANS, formatStoryDate, tellingTime, type StoryDate } from '@/lib/storyDate'
import { formatMoment, writtenHs } from '@/lib/utils'
import { getAudioUrl } from '@/lib/storage'
import { AudioPlayer } from '@/components/audio/AudioPlayer'
import { RecordButton } from '@/components/audio/RecordButton'
import { CoachPanel } from '@/components/story/CoachPanel'
import { FrameworkCard } from '@/components/story/FrameworkCard'
import { FrameworkPanel } from '@/components/story/FrameworkPanel'
import { StatusPicker } from '@/components/story/StatusPicker'
import { StoryDatePicker } from '@/components/story/StoryDatePicker'
import { ThemesField } from '@/components/story/ThemesField'
import { Avatar } from '@/components/shared/Avatar'
import { Dialog } from '@/components/shared/Dialog'
import { Grow } from '@/components/shared/Grow'
import { Arrow, Back } from '@/components/shared/icons'
import { Loading } from '@/components/shared/Loading'
import { usePage } from '@/hooks/usePage'
import { NotFound } from '@/components/shared/NotFound'
import { Toggle } from '@/components/shared/Toggle'

export function StoryPage() {
  const { id } = useParams<{ id: string }>()
  const { story, loading, reload } = useStory(id)
  if (loading) return <Loading />
  if (!story) return <NotFound />
  return <Page key={story.id} story={story} reload={reload} />
}

export function NewStoryPage() {
  const [params] = useSearchParams()
  return <Page framework={params.get('framework') ?? undefined} />
}

/** One page to read a story and write it. What changes is saved with the button, except how ready it is, which saves at once. */
function Page({ story, reload, framework: picked }: { story?: Story; reload?: () => void; framework?: string }) {
  const navigate = useNavigate()
  const { state } = useLocation()
  const library: string = state?.library ?? '/'
  const { team, firstName } = useAuth()
  const { createStory, updateStory, removeStory } = useStories()
  const { draft, set, changed, markSaved } = useStoryDraft(story, picked)
  const { frameworks, loading: findingFrameworks } = useFrameworks()
  const coach = useCoach(story?.id)
  usePage(story?.title || 'New story')
  const recorder = useAudioRecorder()
  const [oldAudioUrl, setOldAudioUrl] = useState<string | null>(null)
  const [keepOldAudio, setKeepOldAudio] = useState(true)
  const [panel, setPanel] = useState<'framework' | 'coach' | 'date' | 'delete' | null>(null)
  const [part, setPart] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState('')

  useEffect(() => {
    if (story?.audioPath) getAudioUrl(story.audioPath).then(setOldAudioUrl)
  }, [story?.audioPath])

  // One that was taken out since falls back to the 7H
  const framework = frameworks.find((f) => f.id === draft.framework) ?? frameworks[0]
  const answers = answersFor(draft, framework)
  /** What's under each part put together, for a new story where only those were written */
  const fromParts = framework.kind === 'tips' ? '' : framework.parts.filter((p) => answers[p.key]?.trim()).map((p) => `${p.name}: ${answers[p.key]}`).join('\n\n')
  const write = (key?: string) => { setPart(key ?? null); setPanel('framework') }

  const audioChanged = !!recorder.audioBlob || !keepOldAudio
  const unsaved = changed || audioChanged || recorder.isRecording
  // Saving and deleting leave the page on purpose
  const leaving = useRef(false)
  const blocker = useBlocker(({ currentLocation, nextLocation }) => unsaved && !leaving.current && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (!unsaved) return
    const ask = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', ask)
    return () => window.removeEventListener('beforeunload', ask)
  }, [unsaved])

  const save = async (): Promise<boolean> => {
    const input: StoryInput = {
      ...draft,
      title: draft.title.trim() || 'Untitled Story',
      fullStoryCopy: draft.fullStoryCopy || (story ? '' : fromParts),
      audioBlob: recorder.audioBlob ?? undefined,
    }
    setProblem('')
    setSaving(true)
    try {
      if (story) {
        // An empty path is what takes the recording off the story.
        await updateStory(story.id, { ...input, ...(!keepOldAudio && { audioPath: '' }) })
        set({ title: input.title })
        markSaved({ ...draft, title: input.title })
        if (audioChanged) reload?.()
      } else {
        const made = await createStory(input)
        if (!made) throw new Error('Not saved')
        if (blocker.state !== 'blocked') {
          leaving.current = true
          navigate(`/story/${made.id}`, { replace: true, state })
        }
      }
      return true
    } catch (e) {
      console.error('Saving the story failed:', e)
      setProblem("That didn't save. Your words are still here, so try again.")
      return false
    } finally {
      setSaving(false)
    }
  }

  // Shows at once, and goes back if it didn't save
  const setStatus = async (status: StoryStatus) => {
    const before = draft.status
    set({ status })
    if (!story) return
    setProblem('')
    try {
      await updateStory(story.id, { status })
      markSaved({ status })
    } catch (e) {
      console.error('Saving the status failed:', e)
      set({ status: before })
      setProblem("That didn't save, so it's back to how it was. Try again.")
    }
  }

  const remove = async () => {
    if (!story) return
    try {
      await removeStory(story)
      leaving.current = true
      navigate(library)
    } catch (e) {
      console.error('Deleting the story failed:', e)
      setPanel(null)
      setProblem("That didn't delete. Your story is still here.")
    }
  }

  const words = draft.fullStoryCopy.trim() ? draft.fullStoryCopy.trim().split(/\s+/).length : 0
  const length = tellingTime(draft.fullStoryCopy)
  // A new recording first, or the one that was there
  const playing = recorder.audioUrl || (keepOldAudio ? oldAudioUrl : null)
  const more = writtenHs(draft, MORE_H_ITEMS)
  const means = draft.dateMeans === 'written' ? 'Written' : 'Happened'
  const recordButton = { isRecording: recorder.isRecording, blocked: recorder.blocked, onStart: recorder.startRecording, onStop: recorder.stopRecording }

  return (
    <div className="mx-auto min-h-screen max-w-[1600px]">
      <header className="flex items-center justify-between gap-1.5 px-3 py-2 font-sans text-[13px] sm:grid sm:grid-cols-[1fr_auto_1fr] sm:gap-4 sm:px-10 sm:py-3">
        <Link to={library} aria-label="Library" className="flex min-h-11 min-w-10 items-center gap-2.5 justify-self-start"><Back /><span className="hidden sm:inline">Library</span></Link>
        <StatusPicker value={draft.status} onChange={setStatus} />
        <div className="flex min-w-10 items-center justify-end gap-1 sm:gap-5">
          <span className="hidden tabular-nums text-graphite sm:block">{words} {words === 1 ? 'word' : 'words'}</span>
          <RecordButton small {...recordButton} />
        </div>
      </header>

      <div className="grid gap-8 pb-24 sm:pt-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-10 lg:pt-12 lg:pl-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,760px)_320px]">
        <div className="hidden xl:block" />
        <main className="rounded-sheet bg-sheet px-5 pb-20 pt-10 sm:mx-10 sm:px-12 sm:pt-14 lg:mx-0 lg:px-14 lg:pt-[72px] xl:px-20">
          <p className="mb-7 flex items-center gap-2.5 font-sans text-[13px] text-graphite">
            <Avatar size={26} />
            <span>{firstName && <><span className="text-ink">{firstName}</span> · </>}{draft.date ? `${means} ${formatStoryDate(draft)}` : 'No date yet'}</span>
          </p>
          <h1 className="sr-only">{draft.title || 'New story'}</h1>
          <Grow
            aria-label="Title"
            placeholder="Give it a name"
            value={draft.title}
            autoFocus={!story}
            onChange={(e) => set({ title: e.target.value.replace(/\n/g, ' ') })}
            className="page-field text-[40px] leading-[1.02] tracking-[-0.025em] text-title sm:text-[52px] lg:text-[64px]"
          />
          <Grow
            aria-label="In a line or two"
            placeholder="In a line or two, what's it about?"
            value={draft.shortDescription}
            onChange={(e) => set({ shortDescription: e.target.value })}
            className="page-field mt-6 text-[20px] font-light italic leading-[1.45] text-graphite sm:text-[24px]"
          />
          <div className="my-8 h-px bg-rule" />
          <Grow
            aria-label="Your story"
            placeholder={fromParts && !story ? "Write it out, or leave this empty and what you wrote in the framework goes in here together." : 'Tell it however it comes out.'}
            value={draft.fullStoryCopy}
            onChange={(e) => set({ fullStoryCopy: e.target.value })}
            className="page-field min-h-[40vh] text-[19px] leading-[1.75] md:text-[21px]"
          />
        </main>

        <aside aria-label="About this story" className="flex flex-col gap-4 px-5 pb-10 font-sans text-[12px] text-graphite sm:px-10 lg:pl-0 lg:pt-[72px]">
          {!findingFrameworks && (
            <FrameworkCard frameworks={frameworks} framework={framework} answers={answers} more={framework.id === SEVEN_H ? more : 0} onPick={(id) => set({ framework: id })} onAnswer={(key, value) => set(answerPart(draft, framework, key, value))} onOpen={write}>
              {coach.on && (
                <>
                  <button type="button" disabled={!story} onClick={() => setPanel('coach')} className="mt-4 flex min-h-11 w-full items-center justify-between gap-3 rounded-button border border-button px-4 text-left text-[14px] disabled:border-graphite/40 disabled:text-graphite">Ask Lorna, your coach<Arrow /></button>
                  {!story && <p className="mt-2 text-graphite">Save this story first, then Lorna can read it.</p>}
                </>
              )}
            </FrameworkCard>
          )}

          <Card title="Say it">
            <RecordButton {...recordButton} />
            {playing && <AudioPlayer audioUrl={playing} onRemove={() => (recorder.audioUrl ? recorder.clearRecording() : setKeepOldAudio(false))} />}
            <p className="font-serif text-[14px] italic leading-snug">Tell it out loud, and your voice stays with the story.</p>
          </Card>

          <Card title="When it's from">
            <p className="border-b border-rule pb-3 font-serif text-[22px] leading-none text-ink">{formatStoryDate(draft)}</p>
            {draft.date && (
              <>
                <span aria-hidden="true" className="label">The date is when it</span>
                <Toggle label="The date is when it" choices={DATE_MEANS} value={draft.dateMeans} onChange={(dateMeans) => set({ dateMeans })} />
              </>
            )}
            <button type="button" onClick={() => setPanel('date')} className="link self-start text-ink">{draft.date ? 'Change the date' : 'Add a date'}</button>
            {story && <p>Added to StoryKeepr {formatMoment(story.createdAt)}</p>}
          </Card>

          <Card title="This story">
            <p className="flex items-baseline gap-2 border-b border-rule pb-3">
              <span className="font-serif text-[34px] leading-none tabular-nums text-ink">{words}</span>
              <span className="text-[13px]">{words === 1 ? 'word' : 'words'}{length && ` · ${length} aloud`}</span>
            </p>
            <ThemesField themes={draft.tags} onChange={(tags) => set({ tags })} />
            <label className="flex flex-col gap-1">
              <span className="label">Mood</span>
              <input value={draft.mood} onChange={(e) => set({ mood: e.target.value })} className="field" />
            </label>
          </Card>

          <button type="button" onClick={save} disabled={saving || !team || recorder.isRecording || (!!story && !unsaved)} className="main-button">
            {saving ? 'Saving' : recorder.isRecording ? 'Stop recording to save' : story && !unsaved ? 'Saved' : <>Save this story<Arrow /></>}
          </button>
          <p role="alert" className="text-[13px] text-error empty:hidden">{problem}</p>
          {story && <button type="button" onClick={() => setPanel('delete')} className="link mt-2 self-start text-graphite hover:text-error">Delete this story</button>}
        </aside>
      </div>

      {panel === 'framework' && <FrameworkPanel framework={framework} answers={answers} start={part} draft={draft} onAnswer={(key, value) => set(answerPart(draft, framework, key, value))} onMoreH={(key, value) => set({ [key]: value })} onClose={() => setPanel(null)} />}
      {panel === 'coach' && <CoachPanel frameworks={frameworks} framework={framework} replies={coach.replies} onAsk={(asked) => coach.ask(draft, framework, answers, asked)} onWrite={write} onClose={() => setPanel(null)} />}
      {panel === 'date' && <DatePanel start={draft} onPick={set} onClose={() => setPanel(null)} />}
      {panel === 'delete' && (
        <Dialog title="Delete this story?" onClose={() => setPanel(null)}>
          <p className="text-[15px]">"{story?.title}" goes for good, with its recording. This can't be undone.</p>
          <div className="flex flex-wrap items-center justify-end gap-5">
            <button type="button" className="link" onClick={() => setPanel(null)}>Keep it</button>
            <button type="button" className="min-h-11 rounded-button bg-error px-5 text-[14px] font-medium text-white" onClick={remove}>Delete it</button>
          </div>
        </Dialog>
      )}
      {blocker.state === 'blocked' && (
        <Dialog title="Save before you go?" onClose={() => blocker.reset()}>
          <p className="text-[15px]">
            {recorder.isRecording ? "You're still recording. Stop it first, or leave without it." : "There's something here you haven't saved yet."}
          </p>
          <p role="alert" className="-mt-3 text-error empty:hidden">{problem}</p>
          <div className="flex flex-wrap items-center justify-end gap-5">
            <button type="button" className="link" onClick={() => blocker.proceed()}>Leave without saving</button>
            {!recorder.isRecording && (
              <button type="button" disabled={saving || !team} className="main-button" onClick={async () => { if (await save()) blocker.proceed() }}>{saving ? 'Saving' : 'Save it'}</button>
            )}
          </div>
        </Dialog>
      )}
    </div>
  )
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-card bg-sheet px-5 pb-5 pt-4">
      <h2 className="font-serif text-[20px] leading-tight">{title}</h2>
      {children}
    </section>
  )
}

/** The date waits in here until it's whole, so a half-filled one never reaches the story. */
function DatePanel({ start, onPick, onClose }: { start: StoryDate; onPick: (date: StoryDate) => void; onClose: () => void }) {
  const [date, setDate] = useState<StoryDate | null>(start)
  return (
    <Dialog side title="When is this story from?" onClose={onClose}>
      <StoryDatePicker start={start} onChange={setDate} />
      <button
        type="button"
        disabled={!date}
        className="main-button"
        onClick={() => { if (date) onPick({ date: date.date, datePrecision: date.datePrecision, dateMeans: date.dateMeans }); onClose() }}
      >
        Use this date<Arrow />
      </button>
    </Dialog>
  )
}
