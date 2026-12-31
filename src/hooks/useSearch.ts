import { useMemo, useState } from 'react'
import type { Story } from '@/lib/types'
import { ALL_H_ITEMS } from '@/lib/constants'
import { formatStoryDate } from '@/lib/storyDate'

/** Everything written in a story, so any word in it finds it. */
function words(s: Story) {
  return [s.title, s.shortDescription, s.fullStoryCopy, s.mood, formatStoryDate(s), ...s.tags, ...ALL_H_ITEMS.map((h) => s[h.key])]
    .filter(Boolean).join('\n').toLowerCase()
}

export function useSearch(stories: Story[]) {
  const [query, setQuery] = useState('')
  const [activeTag, setActiveTag] = useState<string | null>(null)

  const filtered = useMemo(() => {
    let result = stories

    if (activeTag) {
      result = result.filter((s) => s.tags.includes(activeTag))
    }

    if (query.trim()) {
      const q = query.trim().toLowerCase()
      result = result.filter((s) => words(s).includes(q))
    }

    return result
  }, [stories, query, activeTag])

  return { query, setQuery, activeTag, setActiveTag, filtered }
}
