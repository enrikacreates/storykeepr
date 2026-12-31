import { useState } from 'react'
import { ThemeChip } from '@/components/shared/ThemeChip'

export function ThemesField({ themes, onChange }: { themes: string[]; onChange: (themes: string[]) => void }) {
  const [text, setText] = useState('')
  // On leaving the field too, so a theme typed right before Save isn't lost
  const add = () => {
    const theme = text.trim().toLowerCase()
    if (theme && !themes.includes(theme)) onChange([...themes, theme])
    setText('')
  }
  return (
    <div className="flex flex-col gap-2">
      <span className="label">Themes</span>
      {themes.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {themes.map((t) => <ThemeChip key={t} theme={t} onRemove={() => onChange(themes.filter((x) => x !== t))} />)}
        </div>
      )}
      <input
        aria-label="Add a theme"
        placeholder="Add a theme"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add() } }}
        onBlur={add}
        className="field"
      />
    </div>
  )
}
