import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Sparkles, PenLine } from 'lucide-react'
import type { StoryInput } from '@/lib/types'
import { useStories } from '@/hooks/useStories'
import { GuidedFlow } from '@/components/story/GuidedFlow'
import { FreeformEditor } from '@/components/story/FreeformEditor'
import { NotSaved } from '@/components/story/NotSaved'

type Mode = 'pick' | 'guided' | 'freeform'

const MODES = [
  { key: 'freeform', name: 'Just write', about: 'A title and your story. The H\'s are there if you want them.', icon: PenLine, tint: 'bg-surface-beige' },
  { key: 'guided', name: 'Walk through your 7H', about: 'One H at a time, from the hook to the heart of the matter. Skip any you don\'t need.', icon: Sparkles, tint: 'bg-surface-mint' },
] as const

export function NewStoryPage() {
  const [mode, setMode] = useState<Mode>('pick')
  const [notSaved, setNotSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const { createStory } = useStories()
  const navigate = useNavigate()

  const handleSave = async (data: StoryInput) => {
    setNotSaved(false)
    setSaving(true)
    const story = await createStory(data).catch(() => null)
    setSaving(false)
    if (story) navigate(`/story/${story.id}`, { replace: true })
    else setNotSaved(true)
  }

  if (mode !== 'pick') {
    const Editor = mode === 'guided' ? GuidedFlow : FreeformEditor
    return <><Editor onSave={handleSave} onBack={() => setMode('pick')} saving={saving} />{notSaved && <NotSaved />}</>
  }

  return (
    <div className="flex flex-col gap-5 py-4">
      <div>
        <h2 className="font-display text-h1 font-medium text-text-heading mb-1">New story</h2>
        <p className="text-label text-text-muted">How do you want to tell it?</p>
      </div>
      {MODES.map((m) => (
        <button
          key={m.key}
          type="button"
          onClick={() => setMode(m.key)}
          className="bg-bg-white rounded-lg shadow-card p-6 text-left hover:shadow-md transition-shadow flex items-start gap-4"
        >
          <span className={`w-11 h-11 shrink-0 rounded-full ${m.tint} flex items-center justify-center`}>
            <m.icon size={20} className="text-primary-teal" />
          </span>
          <span className="flex flex-col gap-1">
            <span className="font-display text-h3 font-medium text-text-heading">{m.name}</span>
            <span className="text-label text-text-muted">{m.about}</span>
          </span>
        </button>
      ))}
    </div>
  )
}
