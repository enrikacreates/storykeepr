import type { HFrameworkItem } from '@/lib/types'

interface HSectionProps {
  item: HFrameworkItem
  value: string | undefined
}

export function HSection({ item, value }: HSectionProps) {
  if (!value?.trim()) return null

  return (
    <div className={`${item.surface} rounded-lg p-5`}>
      <h4 className="font-display text-body font-medium text-text-heading mb-1">
        {item.label}
      </h4>
      <p className="text-label text-text-heading leading-relaxed whitespace-pre-wrap">
        {value}
      </p>
    </div>
  )
}
