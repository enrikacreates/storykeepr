import { useState, useCallback, useEffect } from 'react'
import type { Story, StoryInput } from '@/lib/types'
import { newestFirst } from '@/lib/storyDate'
import { rowToStory, storyToRow } from '@/lib/types'
import { storyDb } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { uploadAudio, deleteAudio } from '@/lib/storage'

export function useStories() {
  const { team } = useAuth()
  const [stories, setStories] = useState<Story[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  const refresh = useCallback(async () => {
    if (!team) return
    setLoading(true)
    const { data, error } = await storyDb
      .from('stories')
      .select('*')
      .eq('team_id', team.id)
      .order('date', { ascending: false })

    if (error) {
      console.error('Could not load stories:', error.message)
      setFailed(true)
      setLoading(false)
      return
    }

    setFailed(false)
    const mapped = ((data || []) as Record<string, unknown>[]).map(rowToStory).sort(newestFirst)
    setStories(mapped)

    // Extract unique tags from all stories
    const tagSet = new Set<string>()
    for (const story of mapped) {
      for (const tag of story.tags) {
        tagSet.add(tag)
      }
    }
    setTags(Array.from(tagSet).sort())
    setLoading(false)
  }, [team])

  useEffect(() => {
    refresh()
  }, [refresh])

  const createStory = useCallback(async (data: StoryInput) => {
    if (!team) return null
    const { audioBlob, ...fields } = data
    // The recording goes up first, under an id picked here. If it fails,
    // nothing is half-saved and trying again can't make a second story.
    const id = crypto.randomUUID()
    const audioPath = audioBlob ? await uploadAudio(audioBlob, team.id, id) : undefined
    const row = storyToRow({ ...fields, id, audioPath, teamId: team.id })

    const { data: inserted, error } = await storyDb
      .from('stories')
      .insert(row)
      .select()
      .single()

    if (error || !inserted) return null

    await refresh()
    return rowToStory(inserted)
  }, [team, refresh])

  const updateStory = useCallback(async (
    id: string,
    data: Partial<Story> & { audioBlob?: Blob }
  ) => {
    if (!team) throw new Error('Your account is still loading')
    const { audioBlob, ...fields } = data
    const row = storyToRow({ ...fields, teamId: team.id })

    // Upload new audio if provided
    if (audioBlob) {
      const path = await uploadAudio(audioBlob, team.id, id)
      Object.assign(row, { audio_path: path })
    }

    const { data: saved, error } = await storyDb
      .from('stories')
      .update(row)
      .eq('id', id)
      .select('id')
    // The page leaves the editor once this returns, so a save that didn't
    // happen has to stop it, or the words are gone.
    if (error || !saved?.length) throw new Error(error?.message ?? 'Not saved')

    await refresh()
  }, [team, refresh])

  const removeStory = useCallback(async (story: Story) => {
    const { error } = await storyDb
      .from('stories')
      .delete()
      .eq('id', story.id)
    if (error) throw new Error(error.message)

    // The recording goes last, so a story that couldn't be deleted keeps its voice.
    if (story.audioPath) {
      try { await deleteAudio(story.audioPath) } catch { /* the story is gone either way */ }
    }
  }, [])

  return { stories, tags, loading, failed, refresh, createStory, updateStory, removeStory }
}

export function useStory(id: string | undefined) {
  const { team } = useAuth()
  const [story, setStory] = useState<Story | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!id || !team) {
      setStory(null)
      setLoading(false)
      return
    }
    setLoading(true)
    const { data } = await storyDb
      .from('stories')
      .select('*')
      .eq('id', id)
      .single()

    setStory(data ? rowToStory(data) : null)
    setLoading(false)
  }, [id, team])

  useEffect(() => {
    load()
  }, [load])

  return { story, loading, reload: load }
}
