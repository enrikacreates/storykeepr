import { useEffect, useState } from 'react'
import { BUILT_IN, rowToFramework, type Framework } from '@/lib/frameworks'
import { storyDb } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'

export type FrameworkInput = Pick<Framework, 'name' | 'credit' | 'about' | 'kind' | 'parts'>

/** The ones that come with StoryKeepr, then the team's own by name. */
export function useFrameworks() {
  const { team } = useAuth()
  const [own, setOwn] = useState<Framework[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  const [tries, setTries] = useState(0)

  useEffect(() => {
    if (!team) return
    storyDb.from('frameworks').select('*').eq('team_id', team.id).order('name').then(({ data, error }) => {
      if (error) console.error('Could not load frameworks:', error.message)
      else setOwn((data as Record<string, unknown>[]).map(rowToFramework))
      setFailed(!!error)
      setLoading(false)
    })
  }, [team, tries])

  const saveFramework = async (input: FrameworkInput, id?: string): Promise<string> => {
    if (!team) throw new Error('Your account is still loading')
    const row = { team_id: team.id, name: input.name, credit: input.credit, about: input.about, kind: input.kind, parts: input.parts }
    const { data, error } = id
      ? await storyDb.from('frameworks').update(row).eq('id', id).select('id')
      : await storyDb.from('frameworks').insert(row).select('id')
    if (error || !data?.length) throw new Error(error?.message ?? 'Not saved')
    return data[0].id
  }
  const removeFramework = async (id: string) => {
    const { error } = await storyDb.from('frameworks').delete().eq('id', id)
    if (error) throw new Error(error.message)
  }

  return { frameworks: [...BUILT_IN, ...own], loading, failed, refresh: () => setTries((n) => n + 1), saveFramework, removeFramework }
}
