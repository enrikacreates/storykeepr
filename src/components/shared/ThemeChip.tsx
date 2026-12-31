import { Close } from './icons'

const COLORS = ['bg-theme-1', 'bg-theme-2', 'bg-theme-3', 'bg-theme-4']
/** Picked from the word itself, so a theme keeps its color everywhere. */
const colorOf = (theme: string) => COLORS[([...theme].reduce((n, c) => (n * 83 + c.charCodeAt(0)) >>> 0, 0) >>> 16) % COLORS.length]

export function ThemeChip({ theme, onRemove }: { theme: string; onRemove?: () => void }) {
  return (
    <span className={`inline-flex min-h-6 items-center gap-1.5 rounded-full px-3 font-sans text-[12px] leading-none text-ink ${colorOf(theme)}`}>
      {theme}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${theme}`} className="-mr-2 flex h-6 w-6 items-center justify-center">
          <Close size={8} />
        </button>
      )}
    </span>
  )
}
