import { Search, X } from 'lucide-react'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="relative">
      <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-text-muted" />
      <input
        type="search"
        aria-label="Search your stories"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search a word, a person, a place"
        className="w-full bg-bg-white rounded-pill pl-12 pr-12 min-h-13 text-label [&::-webkit-search-cancel-button]:hidden shadow-card focus:outline-none focus:shadow-md transition-shadow"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear the search"
          className="absolute right-2 p-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-heading transition-colors"
        >
          <X size={16} />
        </button>
      )}
    </div>
  )
}
