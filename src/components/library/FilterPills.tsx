import { TagPill } from '@/components/shared/TagPill'

interface FilterPillsProps {
  tags: string[]
  activeTag: string | null
  onSelectTag: (tag: string | null) => void
}

export function FilterPills({ tags, activeTag, onSelectTag }: FilterPillsProps) {
  if (tags.length === 0) return null

  return (
    <div className="flex flex-wrap gap-2">
      <TagPill tag="All" active={activeTag === null} onClick={() => onSelectTag(null)} />
      {tags.map((tag) => (
        <TagPill
          key={tag}
          tag={tag}
          active={activeTag === tag}
          onClick={() => onSelectTag(activeTag === tag ? null : tag)}
        />
      ))}
    </div>
  )
}
