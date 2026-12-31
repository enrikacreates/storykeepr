import { Link } from 'react-router'
import { useFrameworks } from '@/hooks/useFrameworks'
import { usePage } from '@/hooks/usePage'
import { partLine } from '@/lib/frameworks'
import { SiteNav } from '@/components/layout/SiteNav'
import { Loading } from '@/components/shared/Loading'
import { Plus } from '@/components/shared/icons'

/** Every framework: the ones that come with StoryKeepr, and the ones added since. */
export function FrameworksPage() {
  const { frameworks, loading, failed, refresh } = useFrameworks()
  usePage('Frameworks')
  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-4 pb-16 pt-6 sm:px-10 sm:pt-10 lg:gap-14 lg:px-[120px]">
      <SiteNav />
      <main className="flex flex-col gap-10">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div className="flex flex-col gap-4">
            <h1 className="text-[40px] leading-[0.98] tracking-[-0.03em] sm:text-[56px] lg:text-[72px]">Frameworks</h1>
            <p className="max-w-[52ch] text-[20px] font-light italic leading-relaxed text-graphite">Ways into a story. Open one to see how it goes, then pick it on any story to write with it.</p>
          </div>
          <Link to="/frameworks/new" className="main-button">Add a framework<Plus /></Link>
        </div>
        {failed && (
          <p role="alert" className="font-sans text-[14px] text-error">
            The ones you added didn't open. They're safe. <button type="button" className="link" onClick={refresh}>Try again</button>
          </p>
        )}
        {loading ? <Loading /> : (
          <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {frameworks.map((f, i) => (
              <li key={f.id} className="relative flex flex-col gap-4 overflow-hidden rounded-sheet bg-sheet px-7 pb-7 pt-8 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-title">
                <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-[4px] ${partLine(i)}`} />
                <div className="flex flex-col gap-1">
                  {/* The whole card is the link, and only its name is read out */}
                  <h2 className="break-words text-[30px] leading-[1.1] tracking-[-0.015em]"><Link to={`/frameworks/${f.id}`} className="outline-none underline-offset-4 after:absolute after:inset-0 hover:underline">{f.name}</Link></h2>
                  {f.credit && <p className="meta break-words">{f.credit}</p>}
                </div>
                {f.about && <p className="break-words text-[18px] leading-snug">{f.about}</p>}
                <p className="mt-auto break-words font-sans text-[13px] leading-relaxed text-graphite">
                  {f.kind === 'tips' ? `${f.parts.length} ${f.parts.length === 1 ? 'tip' : 'tips'} to check` : f.parts.map((p) => p.name).join(' · ')}
                </p>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
