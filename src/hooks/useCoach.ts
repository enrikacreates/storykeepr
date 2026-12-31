import { useCallback, useEffect, useState } from 'react'
import type { Framework } from '@/lib/frameworks'
import type { StoryInput } from '@/lib/types'
import { askCoach, coachIsOn } from '@/lib/coach'
import { storyDb } from '@/lib/supabase'

export interface CoachReply {
  id: string
  framework: string
  asked: string
  reply: { working: string; questions: { part: string; question: string }[] }
  created_at: string
}

/** Lorna, for one story: whether Lorna is switched on, what was said before, and asking. */
export function useCoach(storyId?: string) {
  const [on, setOn] = useState(false)
  const [replies, setReplies] = useState<CoachReply[]>([])

  useEffect(() => { coachIsOn().then(setOn) }, [])
  useEffect(() => {
    if (!on || !storyId) return
    storyDb.from('coach_replies').select('*').eq('story_id', storyId).order('created_at', { ascending: false }).limit(20)
      .then(({ data, error }) => { if (!error) setReplies(data as CoachReply[]) })
  }, [on, storyId])

  /** Sends what's on the page now, saved or not. Throws words that can be shown. */
  const ask = useCallback(async (draft: StoryInput, framework: Framework, answers: Record<string, string>, asked: string) => {
    const made = await askCoach({
      storyId,
      asked,
      story: { title: draft.title, line: draft.shortDescription, words: draft.fullStoryCopy },
      framework: { id: framework.id, name: framework.name, about: framework.about, kind: framework.kind, parts: framework.parts.map(({ key, name, ask }) => ({ key, name, ask, answer: answers[key] ?? '' })) },
    })
    setReplies((before) => [made as CoachReply, ...before])
  }, [storyId])

  return { on, replies, ask }
}
