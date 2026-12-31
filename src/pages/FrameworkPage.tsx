import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useFrameworks } from '@/hooks/useFrameworks'
import { partLine } from '@/lib/frameworks'
import { SiteNav } from '@/components/layout/SiteNav'
import { Dialog } from '@/components/shared/Dialog'
import { Arrow } from '@/components/shared/icons'
import { Loading } from '@/components/shared/Loading'
import { usePage } from '@/hooks/usePage'
import { NotFound } from '@/components/shared/NotFound'

/** One framework, laid out to read. */
export function FrameworkPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { frameworks, loading, removeFramework } = useFrameworks()
  const [asking, setAsking] = useState(false)
  const [problem, setProblem] = useState('')
  const framework = frameworks.find((f) => f.id === id)
  usePage(framework?.name ?? 'Framework')
  if (!framework && loading) return <Loading />
  if (!framework) return <NotFound what="framework" to="/frameworks" back="Back to frameworks" />

  const remove = async () => {
    try {
      await removeFramework(framework.id)
      navigate('/frameworks')
    } catch (e) {
      console.error('Deleting the framework failed:', e)
      setAsking(false)
      setProblem("That didn't delete. Your framework is still here.")
    }
  }

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-4 pb-16 pt-6 sm:px-10 sm:pt-10 lg:px-[120px]">
      <SiteNav />
      <main className="grid items-start gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:sticky lg:top-10 lg:col-span-5 lg:pr-8">
          <h1 className="break-words text-[40px] leading-[1] tracking-[-0.03em] sm:text-[56px]">{framework.name}</h1>
          {framework.about && <p className="break-words text-[21px] font-light italic leading-relaxed text-graphite">{framework.about}</p>}
          {framework.credit && <p className="meta break-words text-[13px]">{framework.credit}</p>}
          <Link to={`/new?framework=${framework.id}`} className="main-button self-start">Begin a story with this<Arrow /></Link>
          <div className="flex flex-wrap gap-x-6">
            {framework.own && <Link to={`/frameworks/${framework.id}/edit`} className="link">Change it</Link>}
            <Link to={`/frameworks/new?from=${framework.id}`} className="link">Make your own from this</Link>
            {framework.own && <button type="button" onClick={() => setAsking(true)} className="link text-graphite hover:text-error">Delete it</button>}
          </div>
          <p role="alert" className="font-sans text-[13px] text-error empty:hidden">{problem}</p>
        </div>
        <ol className="flex flex-col rounded-sheet bg-sheet px-6 py-4 sm:px-12 sm:py-6 lg:col-span-7">
          {framework.parts.map((p, i) => (
            <li key={p.key} className="flex gap-5 border-b border-rule py-6 last:border-0">
              <span aria-hidden="true" className={`mt-1 w-[3px] shrink-0 rounded-full ${partLine(i)}`} />
              <div className="min-w-0">
                <h2 className="break-words text-[26px] leading-tight tracking-[-0.01em]">{p.name}</h2>
                <p className="mt-1 break-words text-[18px] leading-relaxed">{p.ask}{p.optional && <span className="text-graphite"> (optional)</span>}</p>
              </div>
            </li>
          ))}
        </ol>
      </main>
      {asking && (
        <Dialog title="Delete this framework?" onClose={() => setAsking(false)}>
          <p className="text-[15px]">Your stories stay as they are. Anything written under "{framework.name}" in a story won't show any more.</p>
          <div className="flex flex-wrap items-center justify-end gap-5">
            <button type="button" className="link" onClick={() => setAsking(false)}>Keep it</button>
            <button type="button" className="min-h-11 rounded-button bg-error px-5 text-[14px] font-medium text-white" onClick={remove}>Delete it</button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
