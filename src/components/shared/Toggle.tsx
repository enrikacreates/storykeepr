/** One of a few, squarer than the readiness steps. */
export function Toggle<T extends string>({ label, choices, value, onChange }: { label: string; choices: { key: T; label: string }[]; value: T; onChange: (key: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5 font-sans text-[12px]">
      {choices.map((c) => (
        <button
          key={c.key}
          type="button"
          aria-pressed={value === c.key}
          onClick={() => onChange(c.key)}
          className={`min-h-8 rounded-toggle border px-2.5 ${value === c.key ? 'border-title bg-title text-white' : 'border-rule text-graphite'}`}
        >
          {c.label}
        </button>
      ))}
    </div>
  )
}
