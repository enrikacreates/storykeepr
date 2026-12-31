import { Chevron } from './icons'

interface PickProps {
  label: string
  /** What shows when nothing is picked. Leave it out when something always is */
  name?: string
  value: string
  options: { key: string; label: string }[]
  onChange: (key: string) => void
  className: string
}

/** A real select under quiet words, so it opens the way each device does it. */
export function Pick({ label, name, value, options, onChange, className }: PickProps) {
  return (
    <span className={`relative has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-title ${className}`}>
      <span aria-hidden="true">{options.find((o) => o.key === value)?.label ?? name}</span>
      <Chevron size={10} />
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 h-full w-full appearance-none text-[16px] text-ink normal-case opacity-0">
        {name !== undefined && <option value="">{name}</option>}
        {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
      </select>
    </span>
  )
}
