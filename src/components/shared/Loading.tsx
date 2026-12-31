export function Loading() {
  return (
    <div role="status" className="flex items-center justify-center py-24">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-button border-t-transparent" />
      <span className="sr-only">Opening your stories</span>
    </div>
  )
}
