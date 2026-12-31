import { useId } from 'react'
import type { HFrameworkItem } from '@/lib/types'

interface StepCardProps {
  item: HFrameworkItem
  value: string
  onChange: (value: string) => void
  autoFocus?: boolean
}

export function StepCard({ item, value, onChange, autoFocus }: StepCardProps) {
  const id = useId()
  return (
    <div className={`${item.surface} rounded-lg p-5`}>
      <h3 className="flex flex-wrap items-baseline gap-x-3 font-display text-h3 font-medium text-text-heading mb-1">
        {item.label}
        {item.optional && <span className="font-sans text-caption font-medium text-text">Optional</span>}
      </h3>
      <label htmlFor={id} className="block text-caption text-text mb-3">{item.prompt}</label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Start writing..."
        autoFocus={autoFocus}
        rows={3}
        className="w-full bg-bg-white/70 rounded-md px-4 py-3 text-label text-text-heading leading-relaxed resize-y focus:outline-none focus:bg-bg-white transition-colors"
      />
    </div>
  )
}
