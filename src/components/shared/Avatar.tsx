import { useAuth } from '@/lib/auth'

export function Avatar({ size }: { size: number }) {
  const { firstName } = useAuth()
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center justify-center rounded-full bg-chip font-sans text-graphite" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {firstName.charAt(0).toUpperCase()}
    </span>
  )
}
